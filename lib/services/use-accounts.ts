"use client";

import { useCallback, useEffect, useState } from "react";
import { createClient } from "@/lib/supabase/client";
import SupabaseDB from "@/lib/utils/db/SupabaseDB";
import type DatabaseInterface from "@/lib/utils/db/DatabaseInterface";

const supabase = createClient();
const db: DatabaseInterface = new SupabaseDB(supabase);

// Keep in sync with the public.user_role enum and the server actions
export const ACCOUNT_ROLES = ["admin", "midwife" , "bhw"] as const;
export type AccountRole = (typeof ACCOUNT_ROLES)[number];
export type RoleFilter = AccountRole | "all";
export type StatusFilter = "active" | "inactive" | "all";

interface AccountDbRow {
  id: string;
  full_name: string;
  email: string;
  role: AccountRole;
  is_active: boolean;
  avatar_url: string | null; // path in the private "avatars" bucket
  last_sign_in_at: string | null;
  total_count: number;
}

export interface AccountRow {
  id: string;
  fullName: string;
  email: string;
  role: AccountRole;
  isActive: boolean;
  avatarUrl: string | null; // signed URL, null when the user has no photo
  lastSignIn: string | null;
}

const toRow = (r: AccountDbRow, avatars: Map<string, string>): AccountRow => ({
  id: r.id,
  fullName: r.full_name,
  email: r.email,
  role: r.role,
  isActive: r.is_active,
  avatarUrl: r.avatar_url ? (avatars.get(r.avatar_url) ?? null) : null,
  lastSignIn: r.last_sign_in_at,
});

// Photos live in a private bucket, so each stored path is exchanged for a signed URL.
// Results are cached so searching and paging don't re-sign (or reload) the same photo.
const AVATAR_TTL_S = 3600;
const avatarCache = new Map<string, { url: string; expiresAt: number }>();

async function signAvatars(paths: string[]): Promise<Map<string, string>> {
  const now = Date.now();
  const urls = new Map<string, string>();
  const missing: string[] = [];

  for (const path of [...new Set(paths)]) {
    const hit = avatarCache.get(path);
    if (hit && hit.expiresAt > now) urls.set(path, hit.url);
    else missing.push(path);
  }

  if (missing.length > 0) {
    try {
      const { data } = await supabase.storage
        .from("avatars")
        .createSignedUrls(missing, AVATAR_TTL_S);
      for (const item of data ?? []) {
        if (item.path && item.signedUrl && !item.error) {
          urls.set(item.path, item.signedUrl);
          avatarCache.set(item.path, {
            url: item.signedUrl,
            expiresAt: now + (AVATAR_TTL_S - 300) * 1000,
          });
        }
      }
    } catch {
      // can't sign: those rows fall back to initials
    }
  }

  return urls;
}

async function fetchAccounts(params: {
  search: string;
  role: RoleFilter;
  status: StatusFilter;
  page: number;
  pageSize: number;
}): Promise<{ rows: AccountRow[]; total: number }> {
  const result = await db.rpc("admin_list_users", {
    p_search: params.search === "" ? null : params.search,
    p_role: params.role === "all" ? null : params.role,
    p_status: params.status === "all" ? null : params.status,
    p_limit: params.pageSize,
    p_offset: (Math.max(params.page, 1) - 1) * params.pageSize,
  });

  if (result.error) throw result.error;

  const data = (result.data ?? []) as AccountDbRow[];
  const avatars = await signAvatars(
    data.map((r) => r.avatar_url).filter((p): p is string => !!p),
  );
  return {
    rows: data.map((r) => toRow(r, avatars)),
    total: data.length > 0 ? Number(data[0].total_count) : 0,
  };
}

export function useAccountSearch(pageSize = 10, debounceMs = 300) {
  const [search, setSearch] = useState("");
  const [debounced, setDebounced] = useState("");
  const [role, setRoleValue] = useState<RoleFilter>("all");
  const [status, setStatusValue] = useState<StatusFilter>("all");
  const [page, setPage] = useState(1);
  const [rows, setRows] = useState<AccountRow[]>([]);
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [reloadKey, setReloadKey] = useState(0);

  useEffect(() => {
    const timer = setTimeout(() => {
      setDebounced(search.trim());
      setPage(1);
    }, debounceMs);
    return () => clearTimeout(timer);
  }, [search, debounceMs]);

  useEffect(() => {
    let cancelled = false;
    setLoading(true);

    fetchAccounts({ search: debounced, role, status, page, pageSize })
      .then((result) => {
        if (cancelled) return;
        if (result.rows.length === 0 && result.total > 0 && page > 1) {
          setPage(Math.ceil(result.total / pageSize));
          return;
        }
        setRows(result.rows);
        setTotal(result.total);
        setError(null);
      })
      .catch(() => {
        if (!cancelled) setError("Couldn't load the users list. Please try again.");
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, [debounced, role, status, page, pageSize, reloadKey]);

  const setRole = useCallback((v: RoleFilter) => {
    setRoleValue(v);
    setPage(1);
  }, []);

  const setStatus = useCallback((v: StatusFilter) => {
    setStatusValue(v);
    setPage(1);
  }, []);

  const refresh = useCallback(() => setReloadKey((k) => k + 1), []);

  const pages = Math.max(1, Math.ceil(total / pageSize));

  return {
    search,
    setSearch,
    role,
    setRole,
    status,
    setStatus,
    page,
    setPage,
    pages,
    pageSize,
    rows,
    total,
    from: total === 0 ? 0 : (page - 1) * pageSize + 1,
    to: Math.min(page * pageSize, total),
    loading,
    typing: search.trim() !== debounced,
    error,
    refresh,
  };
}
