import { createClient } from "@/lib/supabase/client";
import SupabaseDB from "@/lib/utils/db/SupabaseDB";
import type DatabaseInterface from "@/lib/utils/db/DatabaseInterface";

const db: DatabaseInterface = new SupabaseDB(createClient());

export type ArchiveModule = "maternal" | "philpen" | "patients";
export type ArchiveFilter = ArchiveModule | "all";

export interface ArchiveParams {
  search: string;
  module: ArchiveFilter;
  dateFrom: string;
  dateTo: string;
  page: number;
  pageSize: number;

}

interface ArchivedDbRow {
  module: ArchiveModule;
  record_id: number;
  patient_id: number;
  patient_name: string;
  archived_at: string;
  archived_by: string | null;
  total_count: number;
}

export interface ArchivedRow {
  key: string; // unique across modules, e.g. "philpen:12"
  module: ArchiveModule;
  recordId: number;
  patientId: number;
  name: string;
  archivedAt: string;
  archivedBy: string;
}

export type ArchiveCounts = Record<ArchiveModule, number>;

const toRow = (r: ArchivedDbRow): ArchivedRow => ({
  key: `${r.module}:${r.record_id}`,
  module: r.module,
  recordId: Number(r.record_id),
  patientId: Number(r.patient_id),
  name: r.patient_name,
  archivedAt: r.archived_at,
  archivedBy: r.archived_by ?? "—",
});

export async function searchArchived({
  search,
  module,
  dateFrom,
  dateTo,
  page,
  pageSize,
}: ArchiveParams): Promise<{ rows: ArchivedRow[]; total: number }> {
  const result = await db.rpc("search_archived_records", {
    p_search: search.trim() === "" ? null : search.trim(),
    p_module: module === "all" ? null : module,
    p_date_from: dateFrom === "" ? null : dateFrom,
    p_date_to: dateTo === "" ? null : dateTo,
    p_limit: pageSize,
    p_offset: (Math.max(page, 1) - 1) * pageSize,
  });

  if (result.error) throw result.error;

  const data = (result.data ?? []) as ArchivedDbRow[];
  return {
    rows: data.map(toRow),
    total: data.length > 0 ? Number(data[0].total_count) : 0,
  };
}

export async function countArchived(): Promise<ArchiveCounts> {
  const result = await db.rpc("count_archived_records");
  if (result.error) throw result.error;

  const counts: ArchiveCounts = { maternal: 0, philpen: 0, patients: 0 };
  for (const r of (result.data ?? []) as { module: ArchiveModule; total: number }[]) {
    counts[r.module] = Number(r.total);
  }
  return counts;
}

const toItems = (rows: ArchivedRow[]) =>
  rows.map((r) => ({ module: r.module, id: r.recordId }));

async function runBatch(fn: string, rows: ArchivedRow[]): Promise<number> {
  const result = await db.rpc(fn, { p_items: toItems(rows) });
  if (result.error) throw result.error;

  const affected = Number(((result as {data: any}).data ?? [0])[0]);
  if (!affected) throw new Error("Nothing was changed. The records may no longer be archived.");
  return affected;
}

export const restoreArchived = (rows: ArchivedRow[]) => runBatch("restore_archived_records", rows);
export const purgeArchived = (rows: ArchivedRow[]) => runBatch("purge_archived_records", rows);
