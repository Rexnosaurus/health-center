"use client";

import { useCallback, useEffect, useState } from "react";
import {
  Baby,
  ChevronLeft,
  ChevronRight,
  HeartPulse,
  Pill,
  RotateCcw,
  Search,
  type LucideIcon,
} from "lucide-react";
import { twMerge } from "tailwind-merge";
import {
  ACTION_LABEL,
  fetchLogs,
  type ActionFilter,
  type LogAction,
  type LogRow,
} from "@/lib/services/logs";

const PAGE_SIZE = 10;

const ACTION_STYLE: Record<LogAction, { icon: LucideIcon; badge: string }> = {
  maternal_registered: { icon: Baby, badge: "bg-pink-100 text-pink-700" },
  philpen_assessment: { icon: HeartPulse, badge: "bg-blue-100 text-blue-700" },
  supplement_dispensed: { icon: Pill, badge: "bg-green-100 text-green-700" },
};

const dateTime = new Intl.DateTimeFormat("en-PH", {
  dateStyle: "medium",
  timeStyle: "short",
  timeZone: "Asia/Manila",
});

const INPUT = "rounded-md border border-slate-300 px-2 py-1.5 font-normal";

// Reads as a sentence: "Maria registered Ana", "Maria dispensed Iron to Ana"
function Sentence({ r }: { r: LogRow }) {
  const who = <strong>{r.actorName}</strong>;
  const whom = <strong>{r.patientName}</strong>;

  if (r.action === "supplement_dispensed") {
    return (
      <>
        {who} dispensed to {whom}
      </>
    );
  }
  if (r.action === "philpen_assessment") {
    return (
      <>
        {who} registered / assessed {whom}
      </>
    );
  }
  return (
    <>
      {who} registered {whom}
    </>
  );
}

type LogsBrowserProps = {
  /**
   * Show the search / action / date filter bar.
   * Defaults to `false` so the component can be embedded as a plain list.
   */
  SearchFilter?: boolean;
};

export default function LogsBrowser({ SearchFilter = false }: LogsBrowserProps) {
  const [search, setSearch] = useState("");
  const [debounced, setDebounced] = useState("");
  const [action, setAction] = useState<ActionFilter>("all");
  const [dateFrom, setDateFrom] = useState("");
  const [dateTo, setDateTo] = useState("");
  const [page, setPage] = useState(1);

  const [rows, setRows] = useState<LogRow[]>([]);
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const t = setTimeout(() => setDebounced(search), 350);
    return () => clearTimeout(t);
  }, [search]);

  useEffect(() => {
    setPage(1);
  }, [debounced, action, dateFrom, dateTo]);

  const load = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await fetchLogs({
        search: debounced,
        action,
        dateFrom,
        dateTo,
        page,
        pageSize: PAGE_SIZE,
      });
      setRows(res.rows);
      setTotal(res.total);
    } catch {
      setError("Could not load the logs. Please try again.");
      window.dispatchEvent(new Event("app:request-failed"));
    } finally {
      setLoading(false);
    }
  }, [debounced, action, dateFrom, dateTo, page]);

  useEffect(() => {
    load();
  }, [load]);

  const pages = Math.max(1, Math.ceil(total / PAGE_SIZE));
  const from = total === 0 ? 0 : (page - 1) * PAGE_SIZE + 1;
  const to = Math.min(page * PAGE_SIZE, total);
  const filtered = !!(search || dateFrom || dateTo || action !== "all");

  const reset = () => {
    setSearch("");
    setDebounced("");
    setAction("all");
    setDateFrom("");
    setDateTo("");
  };

  return (
    <div className="flex flex-col gap-4">
      {/* Filters (optional) */}
      {SearchFilter && (
        <div className="flex flex-wrap items-end gap-3 rounded-lg border border-slate-200 bg-white p-4">
          <label className="flex min-w-[220px] flex-1 flex-col gap-1 text-sm font-medium">
            Search
            <div className="relative">
              <Search className="absolute left-2 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-400" />
              <input
                type="search"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search staff, patient or supplement..."
                className={twMerge(INPUT, "w-full pl-8")}
              />
            </div>
          </label>

          <label className="flex flex-col gap-1 text-sm font-medium">
            Action
            <select
              value={action}
              onChange={(e) => setAction(e.target.value as ActionFilter)}
              className={INPUT}
            >
              <option value="all">All actions</option>
              {(Object.keys(ACTION_LABEL) as LogAction[]).map((a) => (
                <option key={a} value={a}>
                  {ACTION_LABEL[a]}
                </option>
              ))}
            </select>
          </label>

          <label className="flex flex-col gap-1 text-sm font-medium">
            From
            <input
              type="date"
              value={dateFrom}
              max={dateTo || undefined}
              onChange={(e) => setDateFrom(e.target.value)}
              className={INPUT}
            />
          </label>

          <label className="flex flex-col gap-1 text-sm font-medium">
            To
            <input
              type="date"
              value={dateTo}
              min={dateFrom || undefined}
              onChange={(e) => setDateTo(e.target.value)}
              className={INPUT}
            />
          </label>

          <button
            type="button"
            onClick={reset}
            disabled={!filtered}
            className="inline-flex items-center gap-1.5 rounded-lg border border-blue-500 px-3 py-1.5 text-sm font-medium text-blue-600 hover:bg-blue-50 disabled:cursor-not-allowed disabled:opacity-50"
          >
            <RotateCcw className="h-4 w-4" />
            Reset
          </button>
        </div>
      )}

      {/* Table */}
      <div className="rounded-lg border border-slate-200 bg-white">
        {error && (
          <p className="flex items-center justify-between gap-3 px-4 pt-3 text-sm text-red-600">
            {error}
            <button type="button" onClick={load} className="font-medium underline">
              Try again
            </button>
          </p>
        )}

        <div className={twMerge("overflow-x-auto", loading && rows.length > 0 && "opacity-60")}>
          <table className="w-full min-w-[820px] text-left text-sm">
            <thead className="bg-slate-50 text-xs text-gray-500">
              <tr>
                <th className="px-4 py-2 font-medium">When</th>
                <th className="px-2 py-2 font-medium">Action</th>
                <th className="px-2 py-2 font-medium">Performed by</th>
                <th className="px-2 py-2 font-medium">Patient</th>
                <th className="px-2 py-2 font-medium">Details</th>
              </tr>
            </thead>
            <tbody>
              {loading && rows.length === 0 && (
                <tr>
                  <td colSpan={5} className="py-8 text-center text-gray-500">
                    Loading logs...
                  </td>
                </tr>
              )}

              {!loading && rows.length === 0 && !error && (
                <tr>
                  <td colSpan={5} className="py-8 text-center text-gray-500">
                    {SearchFilter
                      ? "No activity found. Clear the search or filters to see everything."
                      : "No activity found yet."}
                  </td>
                </tr>
              )}

              {rows.map((r) => {
                const { icon: Icon, badge } = ACTION_STYLE[r.action];
                return (
                  <tr key={r.key} className="border-t align-top">
                    <td className="whitespace-nowrap px-4 py-2.5 text-gray-700">
                      {dateTime.format(new Date(r.occurredAt))}
                    </td>
                    <td className="px-2 py-2.5">
                      <span
                        className={twMerge(
                          "inline-flex items-center gap-1.5 whitespace-nowrap rounded-md px-2 py-1 text-xs font-medium",
                          badge,
                        )}
                      >
                        <Icon className="h-3.5 w-3.5" />
                        {ACTION_LABEL[r.action]}
                      </span>
                    </td>
                    <td className="px-2 py-2.5 font-medium text-gray-900">{r.actorName}</td>
                    <td className="px-2 py-2.5 font-medium text-gray-900">{r.patientName}</td>
                    <td className="px-2 py-2.5 text-gray-700">
                      <p>
                        <Sentence r={r} />
                      </p>
                      <p className="text-xs text-gray-500">{r.detail}</p>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3 border-t px-4 py-3 text-sm text-gray-700">
          <p>
            Showing {from}–{to} of {total} entries
          </p>
          <div className="flex items-center gap-2">
            <button
              type="button"
              disabled={page <= 1 || loading}
              onClick={() => setPage(page - 1)}
              aria-label="Previous page"
              className="flex h-8 w-8 items-center justify-center rounded-lg border border-slate-200 bg-white hover:bg-slate-50 disabled:opacity-40"
            >
              <ChevronLeft className="h-4 w-4" />
            </button>
            <span>
              {page} / {pages}
            </span>
            <button
              type="button"
              disabled={page >= pages || loading}
              onClick={() => setPage(page + 1)}
              aria-label="Next page"
              className="flex h-8 w-8 items-center justify-center rounded-lg border border-slate-200 bg-white hover:bg-slate-50 disabled:opacity-40"
            >
              <ChevronRight className="h-4 w-4" />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}