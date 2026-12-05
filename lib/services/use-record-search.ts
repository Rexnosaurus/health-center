"use client";

import { useCallback, useEffect, useState } from "react";
import { searchRecords, type RowOf, type SearchSourceKey } from "@/lib/services/record-search";

// Must match the event name listened to in session-guard.tsx
const REQUEST_FAILED_EVENT = "app:request-failed";

export function useRecordSearch<K extends SearchSourceKey>(source: K, pageSize = 10, debounceMs = 300) {
  const [search, setSearch] = useState("");
  const [debounced, setDebounced] = useState("");
  const [date, setDateValue] = useState("");
  const [page, setPage] = useState(1);
  const [rows, setRows] = useState<RowOf<K>[]>([]);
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

    searchRecords(source, { search: debounced, date, page, pageSize })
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
        if (cancelled) return;
        // Never leave stale records on screen after a failed request
        setRows([]);
        setTotal(0);
        setError("Couldn't load the list. Please try again.");
        // Ask the session guard to re-verify the session. It signs the user
        // out and redirects only if the session is really invalid/deactivated,
        // so ordinary errors (network, permissions) do not log anyone out.
        window.dispatchEvent(new Event(REQUEST_FAILED_EVENT));
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, [source, debounced, date, page, pageSize, reloadKey]);

  const setDate = useCallback((value: string) => {
    setDateValue(value);
    setPage(1);
  }, []);

  const clear = useCallback(() => {
    setSearch("");
    setDebounced("");
    setDateValue("");
    setPage(1);
  }, []);

  const refresh = useCallback(() => setReloadKey((k) => k + 1), []);

  const pages = Math.max(1, Math.ceil(total / pageSize));

  return {
    search,
    setSearch,
    date,
    setDate,
    clear,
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
    filtered: debounced !== "" || date !== "",
  };
}
