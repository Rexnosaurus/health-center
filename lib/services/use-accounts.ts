"use client";

import { useCallback, useEffect, useState } from "react";
import { createClient } from "@/lib/supabase/client";
import SupabaseDB from "@/lib/utils/db/SupabaseDB";
import type DatabaseInterface from "@/lib/utils/db/DatabaseInterface";

const db: DatabaseInterface = new SupabaseDB(createClient());

// Keep in sync with the public.user_role enum and the server actions
export const ACCOUNT_ROLES = ["admin", "midwife"] as const;
export type AccountRole = (typeof ACCOUNT_ROLES)[number];
export type RoleFilter = AccountRole | "all";
export type StatusFilter = "active" | "inactive" | "all";

interface AccountDbRow {
  id: string;
  full_name: string;
  email: string;
  role: AccountRole;
  is_active: boolean;
  last_sign_in_at: string | null;
  total_count: number;
}

export interface AccountRow {
  id: string;
  fullName: string;
  email: string;
  role: AccountRole;
  isActive: boolean;
  lastSignIn: string | null;
}

const toRow = (r: AccountDbRow): AccountRow => ({
  id: r.id,
  fullName: r.full_name,
  email: r.email,
  role: r.role,
  isActive: r.is_active,
  lastSignIn: r.last_sign_in_at,
});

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
  return {
    rows: data.map(toRow),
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
