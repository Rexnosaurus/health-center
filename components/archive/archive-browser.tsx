"use client";

import { useEffect, useState } from "react";
import {
  Baby,
  HeartPulse,
  History,
  Info,
  RotateCcw,
  Search,
  Trash2,
  Users,
  type LucideIcon,
} from "lucide-react";
import { twMerge } from "tailwind-merge";
import Modal from "@/components/shared/Modal";
import LineSeparator from "@/components/layout/LineSeparator";
import { useArchiveSearch } from "@/lib/services/use-archive-search";
import {
  purgeArchived,
  restoreArchived,
  type ArchivedRow,
  type ArchiveModule,
} from "@/lib/services/archive";

const MODULES: Record<
  ArchiveModule,
  {
    label: string;
    icon: LucideIcon;
    badge: string;
    card: string;
    accent: string;
  }
> = {
  maternal: {
    label: "Maternal Care",
    icon: Baby,
    badge: "bg-pink-100 text-pink-700",
    card: "border-pink-200 bg-pink-50",
    accent: "text-pink-600",
  },
  philpen: {
    label: "PhilPEN",
    icon: HeartPulse,
    badge: "bg-blue-100 text-blue-700",
    card: "border-blue-200 bg-blue-50",
    accent: "text-blue-600",
  },
  patients: {
    label: "All Patient",
    icon: Users,
    badge: "bg-green-100 text-green-700",
    card: "border-green-200 bg-green-50",
    accent: "text-green-600",
  },
};

const MODULE_ORDER: ArchiveModule[] = ["maternal", "philpen", "patients"];

const dateTimeFormat = new Intl.DateTimeFormat("en-PH", {
  dateStyle: "medium",
  timeStyle: "short",
  timeZone: "Asia/Manila",
});

function formatArchived(iso: string) {
  return dateTimeFormat.format(new Date(iso));
}

function messageOf(err: unknown) {
  const message =
    err && typeof err === "object" && "message" in err
      ? String((err as { message: unknown }).message)
      : "Something went wrong.";

  if (message.toLowerCase().includes("foreign key")) {
    return "This record is still referenced by other records. Purge those first.";
  }
  return message;
}

const BTN =
  "inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-sm font-medium disabled:cursor-not-allowed disabled:opacity-50";

export default function ArchiveBrowser() {
  const s = useArchiveSearch(10);

  const [selected, setSelected] = useState<Set<string>>(new Set());
  const [pending, setPending] = useState<{
    action: "restore" | "purge";
    items: ArchivedRow[];
  } | null>(null);
  const [busy, setBusy] = useState(false);
  const [actionError, setActionError] = useState<string | null>(null);

  useEffect(() => {
    setSelected(new Set());
  }, [s.rows]);

  const selectedRows = s.rows.filter((r) => selected.has(r.key));
  const allSelected =
    s.rows.length > 0 && selectedRows.length === s.rows.length;

  const toggle = (key: string) =>
    setSelected((prev) => {
      const next = new Set(prev);
      if (next.has(key)) next.delete(key);
      else next.add(key);
      return next;
    });

  const toggleAll = () =>
    setSelected(allSelected ? new Set() : new Set(s.rows.map((r) => r.key)));

  const openConfirm = (action: "restore" | "purge", items: ArchivedRow[]) => {
    if (items.length === 0) return;
    setActionError(null);
    setPending({ action, items });
  };

  const closeConfirm = () => {
    if (busy) return;
    setPending(null);
    setActionError(null);
  };

  const runPending = async () => {
    if (!pending) return;
    setBusy(true);
    setActionError(null);

    try {
      if (pending.action === "restore") await restoreArchived(pending.items);
      else await purgeArchived(pending.items);

      setPending(null);
      s.refresh();
    } catch (err) {
      setActionError(messageOf(err));
    } finally {
      setBusy(false);
    }
  };

  const isPurge = pending?.action === "purge";

  return (
    <div className="flex flex-col gap-4">
      {/* Filters */}
      <div className="flex flex-wrap items-end gap-3 rounded-lg border border-slate-200 bg-white p-4">
        <label className="flex min-w-[220px] flex-1 flex-col gap-1 text-sm font-medium">
          Search
          <div className="relative">
            <Search className="absolute left-2 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-400" />
            <input
              type="search"
              value={s.search}
              onChange={(e) => s.setSearch(e.target.value)}
              placeholder="Search by name or ID..."
              className="w-full rounded-md border border-slate-300 py-1.5 pl-8 pr-2 font-normal"
            />
            {(s.typing || s.loading) && (
              <span
                aria-hidden
                className="absolute right-2 top-1/2 h-3 w-3 -translate-y-1/2 animate-spin rounded-full border-2 border-slate-400 border-t-transparent"
              />
            )}
          </div>
        </label>

        <label className="flex flex-col gap-1 text-sm font-medium">
          Module
          <select
            value={s.moduleFilter}
            onChange={(e) =>
              s.setModule(e.target.value as typeof s.moduleFilter)
            }
            className="rounded-md border border-slate-300 px-2 py-1.5 font-normal"
          >
            <option value="all">All Modules</option>
            {MODULE_ORDER.map((m) => (
              <option key={m} value={m}>
                {MODULES[m].label}
              </option>
            ))}
          </select>
        </label>

        <label className="flex flex-col gap-1 text-sm font-medium">
          Archived From
          <input
            type="date"
            value={s.dateFrom}
            max={s.dateTo || undefined}
            onChange={(e) => s.setDateFrom(e.target.value)}
            className="rounded-md border border-slate-300 px-2 py-1.5 font-normal"
          />
        </label>

        <label className="flex flex-col gap-1 text-sm font-medium">
          Archived To
          <input
            type="date"
            value={s.dateTo}
            min={s.dateFrom || undefined}
            onChange={(e) => s.setDateTo(e.target.value)}
            className="rounded-md border border-slate-300 px-2 py-1.5 font-normal"
          />
        </label>

        <div className="ml-auto flex gap-2">
          <button
            type="button"
            onClick={s.clear}
            disabled={!s.filtered}
            className={twMerge(
              BTN,
              "border border-blue-500 text-blue-600 hover:bg-blue-50",
            )}
          >
            <RotateCcw className="h-4 w-4" />
            Reset
          </button>
          <button
            type="button"
            disabled={selectedRows.length === 0}
            onClick={() => openConfirm("purge", selectedRows)}
            className={twMerge(BTN, "bg-blue-600 text-white hover:bg-blue-700")}
          >
            <Trash2 className="h-4 w-4" />
            Purge Selected
          </button>
        </div>
      </div>

      {/* Summary cards (click to filter by module) */}
      <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
        {MODULE_ORDER.map((m) => {
          const cfg = MODULES[m];
          const Icon = cfg.icon;
          return (
            <button
              key={m}
              type="button"
              onClick={() => s.setModule(s.moduleFilter === m ? "all" : m)}
              className={twMerge(
                "flex items-center gap-4 rounded-lg border p-4 text-left hover:shadow",
                cfg.card,
                s.moduleFilter === m && "ring-2 ring-offset-1 ring-current",
                cfg.accent,
              )}
            >
              <Icon className="h-14 w-14 stroke-1" />
              <div className="flex-1">
                <p className="text-sm font-semibold">{cfg.label}</p>
                <p className="text-3xl font-bold text-gray-900">
                  {s.counts[m]}
                </p>
                <p className="text-sm text-gray-700">Archived Records</p>
              </div>
              <span className="text-sm font-medium">
                {s.moduleFilter === m ? "Show all" : "View Details →"}
              </span>
            </button>
          );
        })}
      </div>

      {/* Table */}
      <div className="rounded-lg border border-slate-200 bg-white">
        <div className="flex flex-wrap items-center justify-between gap-3 px-4 py-3">
          <h2 className="flex items-center gap-2 text-lg font-semibold">
            <History className="h-5 w-5" />
            Archived Records
          </h2>

          <div className="flex items-center gap-4">
            <p className="text-sm text-gray-700">
              Showing {s.from}–{s.to} of {s.total} records
            </p>
            <div className="flex items-center gap-2">
              <button
                type="button"
                disabled={s.page <= 1}
                onClick={() => s.setPage(s.page - 1)}
                className="rounded-sm bg-blue-600 px-2 text-white disabled:opacity-50"
                aria-label="Previous page"
              >
                {"<"}
              </button>
              <input
                type="text"
                inputMode="numeric"
                value={s.page}
                onChange={(e) => {
                  const n = Number(e.target.value);
                  if (Number.isFinite(n) && n >= 1 && n <= s.pages)
                    s.setPage(n);
                }}
                className="w-[40px] rounded border text-center"
                aria-label="Page number"
              />
              <span className="text-sm text-gray-600">/ {s.pages}</span>
              <button
                type="button"
                disabled={s.page >= s.pages}
                onClick={() => s.setPage(s.page + 1)}
                className="rounded-sm bg-blue-600 px-2 text-white disabled:opacity-50"
                aria-label="Next page"
              >
                {">"}
              </button>
            </div>
          </div>
        </div>

        {s.error && <p className="px-4 pb-2 text-sm text-red-600">{s.error}</p>}

        <div className={twMerge("overflow-x-auto", s.loading && "opacity-60")}>
          <table className="w-full text-left text-sm">
            <thead className="bg-slate-50 text-xs uppercase text-gray-500">
              <tr>
                <th className="w-10 px-4 py-2">
                  <input
                    type="checkbox"
                    checked={allSelected}
                    onChange={toggleAll}
                    aria-label="Select all rows on this page"
                  />
                </th>
                <th className="px-2 py-2 font-medium">Module</th>
                <th className="px-2 py-2 font-medium">Patient Name</th>
                <th className="px-2 py-2 font-medium">Archived Date</th>
                <th className="px-2 py-2 font-medium">Archived By</th>
                <th className="px-2 py-2 text-right font-medium">Actions</th>
              </tr>
            </thead>
            <tbody>
              {!s.loading && s.rows.length === 0 && (
                <tr>
                  <td colSpan={6} className="py-8 text-center text-gray-500">
                    No archived records found.
                  </td>
                </tr>
              )}

              {s.rows.map((r) => {
                const cfg = MODULES[r.module];
                const Icon = cfg.icon;
                return (
                  <tr key={r.key} className="border-t">
                    <td className="px-4 py-2">
                      <input
                        type="checkbox"
                        checked={selected.has(r.key)}
                        onChange={() => toggle(r.key)}
                        aria-label={`Select ${r.name}`}
                      />
                    </td>
                    <td className="px-2 py-2">
                      <span
                        className={twMerge(
                          "inline-flex items-center gap-1.5 rounded-md px-2 py-1 text-xs font-medium",
                          cfg.badge,
                        )}
                      >
                        <Icon className="h-3.5 w-3.5" />
                        {cfg.label}
                      </span>
                    </td>
                    <td className="px-2 py-2 font-medium">{r.name}</td>
                    <td className="whitespace-nowrap px-2 py-2">
                      {formatArchived(r.archivedAt)}
                    </td>
                    <td className="whitespace-nowrap px-2 py-2">
                      {r.archivedBy}
                    </td>
                    <td className="px-2 py-2">
                      <div className="flex justify-end gap-2">
                        <button
                          type="button"
                          onClick={() => openConfirm("restore", [r])}
                          className={twMerge(
                            BTN,
                            "border border-blue-300 px-2 py-1 text-blue-700 hover:bg-blue-50",
                          )}
                        >
                          <RotateCcw className="h-4 w-4" />
                          Restore
                        </button>
                        <button
                          type="button"
                          onClick={() => openConfirm("purge", [r])}
                          aria-label={`Purge ${r.name}`}
                          className={twMerge(
                            BTN,
                            "border border-red-200 px-2 py-1 text-red-600 hover:bg-red-50",
                          )}
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>

        <div className="flex items-center gap-4 border-t px-4 py-3">
          <label className="flex items-center gap-2 text-sm">
            <input type="checkbox" checked={allSelected} onChange={toggleAll} />
            Select All
          </label>
          <button
            type="button"
            disabled={selectedRows.length === 0}
            onClick={() => openConfirm("restore", selectedRows)}
            className={twMerge(
              BTN,
              "border border-blue-300 text-blue-700 hover:bg-blue-50",
            )}
          >
            <RotateCcw className="h-4 w-4" />
            Restore Selected
          </button>
          {selectedRows.length > 0 && (
            <span className="text-sm text-gray-600">
              {selectedRows.length} selected
            </span>
          )}
        </div>
      </div>

      <div className="flex items-center gap-2 rounded-lg border border-blue-200 bg-blue-50 px-4 py-3 text-sm text-gray-700">
        <Info className="h-4 w-4 shrink-0 text-blue-600" />
        Restoring puts a record back in its module. Purging permanently deletes
        it and cannot be undone.
      </div>

      {/* Confirm restore / purge */}
      <Modal
        state={pending !== null}
        stateSetter={closeConfirm}
        modalWindowClassName="min-w-[35%] justify-start items-start"
      >
        <div className="flex w-full flex-col">
          <header>
            <h1 className="select-none text-2xl font-semibold">
              {isPurge ? "Confirm Permanent Deletion" : "Confirm Restore"}
            </h1>
          </header>

          <LineSeparator />

          <p className="text-gray-700">
            {pending && pending.items.length === 1
              ? `${pending.items[0].name} (${MODULES[pending.items[0].module].label})`
              : `${pending?.items.length ?? 0} records`}
            {isPurge
              ? " will be permanently deleted. "
              : " will be restored to its module. "}
            {isPurge && (
              <span className="text-red-600 underline">
                This cannot be undone.
              </span>
            )}
          </p>

          {actionError && (
            <p className="mt-3 text-sm text-red-600">{actionError}</p>
          )}

          <div className="mt-8 flex w-full flex-row gap-3">
            <button
              type="button"
              disabled={busy}
              onClick={closeConfirm}
              className="w-full rounded-lg border-2 border-gray-400 py-2 hover:border-black disabled:opacity-50"
            >
              Cancel
            </button>
            <button
              type="button"
              disabled={busy}
              onClick={runPending}
              className={twMerge(
                "w-full rounded-lg border-2 py-2 disabled:opacity-50",
                isPurge
                  ? "border-red-400 bg-red-400 hover:border-red-900 hover:bg-red-500"
                  : "border-blue-500 bg-blue-500 text-white hover:border-blue-800 hover:bg-blue-600",
              )}
            >
              {busy ? "Working..." : isPurge ? "Purge" : "Restore"}
            </button>
          </div>
        </div>
      </Modal>
    </div>
  );
}
