"use client";

import { Search } from "lucide-react";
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
    // Changed to flex-row, no wrap, and aligned to stretch
    <div className="mx-2 flex flex-row items-center justify-center gap-3 py-3">
      
      {/* flex-1 allows it to grow but share space */}
      <div className="relative flex-1 min-w-[300px]">
        <Search className="pointer-events-none absolute left-2 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-500" />
        <input
          type="search"
          value={search}
          onChange={(e) => onSearch(e.target.value)}
          placeholder={placeholder}
          aria-label="Search records"
          // Matches the white background you have in the screenshot
          className="w-full rounded-md border border-slate-300 bg-white py-1.5 pl-8 pr-8 text-sm outline-none focus:border-pink-500 focus:ring-1 focus:ring-pink-500"
        />
        {loading && (
          <span
            aria-hidden
            className="absolute right-8 top-1/2 h-3 w-3 -translate-y-1/2 animate-spin rounded-full border-2 border-slate-400 border-t-transparent"
          />
        )}
      </div>

      {/* Group date and children (Add button) so they stay together */}
      <div className="flex shrink-0 items-center gap-2">
        <input
          type="date"
          value={date}
          onChange={(e) => onDate(e.target.value)}
          aria-label="Filter by date"
          className="rounded-md border border-slate-300 bg-white px-2 py-1.5 text-sm text-slate-700 outline-none focus:border-pink-500"
        />

        {showClear && (
          <button
            type="button"
            onClick={onClear}
            className="text-nowrap rounded-lg bg-white/70 px-3 py-1.5 text-sm font-medium hover:bg-white text-slate-700 transition-colors"
          >
            Clear
          </button>
        )}

        {children}
      </div>
    </div>
  );
}