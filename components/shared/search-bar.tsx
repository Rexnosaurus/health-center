"use client";

import type { ReactNode } from "react";

export default function SearchBar({
  search,
  onSearch,
  date,
  onDate,
  onClear,
  showClear,
  loading = false,
  placeholder = "Search by name, address, ID or date...",
  children,
}: {
  search: string;
  onSearch: (value: string) => void;
  date: string;
  onDate: (value: string) => void;
  onClear: () => void;
  showClear: boolean;
  loading?: boolean;
  placeholder?: string;
  children?: ReactNode;
}) {
  return (
    <div className="mx-2 flex items-center justify-center gap-4 py-2">
      <div className="relative w-full">
        <input
          type="search"
          value={search}
          onChange={(e) => onSearch(e.target.value)}
          placeholder={placeholder}
          aria-label="Search records"
          className="w-full rounded-md border border-slate-500 px-2 py-1"
        />
        {loading && (
          <span
            aria-hidden
            className="absolute right-8 top-1/2 h-3 w-3 -translate-y-1/2 animate-spin rounded-full border-2 border-slate-400 border-t-transparent"
          />
        )}
      </div>

      <input
        type="date"
        value={date}
        onChange={(e) => onDate(e.target.value)}
        aria-label="Filter by date"
        className="rounded-md border border-slate-950 px-2"
      />

      {showClear && (
        <button
          type="button"
          onClick={onClear}
          className="text-nowrap rounded-lg bg-white/70 px-3 py-1 text-sm font-medium hover:bg-white"
        >
          Clear
        </button>
      )}

      {children}
    </div>
  );
}