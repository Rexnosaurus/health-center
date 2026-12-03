"use client";

import { useCallback, useEffect, useState } from "react";
import {
  countArchived,
  searchArchived,
  type ArchiveCounts,
  type ArchiveFilter,
  type ArchivedRow,
} from "@/lib/services/archive";

export function useArchiveSearch(pageSize = 10, debounceMs = 300) {
  const [search, setSearch] = useState("");
  const [debounced, setDebounced] = useState("");
  const [moduleFilter, setModuleValue] = useState<ArchiveFilter>("all");
  const [dateFrom, setDateFromValue] = useState("");
  const [dateTo, setDateToValue] = useState("");
  const [page, setPage] = useState(1);
  const [rows, setRows] = useState<ArchivedRow[]>([]);
  const [total, setTotal] = useState(0);
  const [counts, setCounts] = useState<ArchiveCounts>({ maternal: 0, philpen: 0, patients: 0 });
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

    searchArchived({ search: debounced, module: moduleFilter, dateFrom, dateTo, page, pageSize })
      .then((result) => {
        if (cancelled) return;
        // landed on a page that no longer exists (e.g. after purging the last row)
        if (result.rows.length === 0 && result.total > 0 && page > 1) {
          setPage(Math.ceil(result.total / pageSize));
          return;
        }
        setRows(result.rows);
        setTotal(result.total);
        setError(null);
      })
      .catch(() => {
        if (!cancelled) setError("Couldn't load archived records. Please try again.");
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, [debounced, moduleFilter, dateFrom, dateTo, page, pageSize, reloadKey]);

  useEffect(() => {
    let cancelled = false;
    countArchived()
      .then((c) => {
        if (!cancelled) setCounts(c);
      })
      .catch(() => {});
    return () => {
      cancelled = true;
    };
  }, [reloadKey]);

  const setModule = useCallback((value: ArchiveFilter) => {
    setModuleValue(value);
    setPage(1);
  }, []);

  const setDateFrom = useCallback((value: string) => {
    setDateFromValue(value);
    setPage(1);
  }, []);

  const setDateTo = useCallback((value: string) => {
    setDateToValue(value);
    setPage(1);
  }, []);

  const clear = useCallback(() => {
    setSearch("");
    setDebounced("");
    setModuleValue("all");
    setDateFromValue("");
    setDateToValue("");
    setPage(1);
  }, []);

  const refresh = useCallback(() => setReloadKey((k) => k + 1), []);

  const pages = Math.max(1, Math.ceil(total / pageSize));

  return {
    search,
    setSearch,
    moduleFilter,
    setModule,
    dateFrom,
    setDateFrom,
    dateTo,
    setDateTo,
    clear,
    page,
    setPage,
    pages,
    pageSize,
    rows,
    total,
    counts,
    from: total === 0 ? 0 : (page - 1) * pageSize + 1,
    to: Math.min(page * pageSize, total),
    loading,
    typing: search.trim() !== debounced,
    error,
    refresh,
    filtered: debounced !== "" || moduleFilter !== "all" || dateFrom !== "" || dateTo !== "",
  };
}
