import { createClient } from "@/lib/supabase/client";

export type LogAction =
  | "maternal_registered"
  | "philpen_assessment"
  | "supplement_dispensed";

export type ActionFilter = "all" | LogAction;

export type LogRow = {
  key: string;
  action: LogAction;
  occurredAt: string;
  actorId: string | null;
  actorName: string;
  patientId: string;
  patientName: string;
  detail: string;
};

export const ACTION_LABEL: Record<LogAction, string> = {
  maternal_registered: "Registered (Maternal Care)",
  philpen_assessment: "Registered / Assessed (PhilPEN)",
  supplement_dispensed: "Dispensed Supplement",
};

type RpcRow = {
  log_key: string;
  action: LogAction;
  occurred_at: string;
  actor_id: string | null;
  actor_name: string;
  patient_id: string;
  patient_name: string;
  detail: string;
  total_count: number | string;
};

export type LogQuery = {
  search: string;
  action: ActionFilter;
  dateFrom: string; // yyyy-mm-dd or ""
  dateTo: string;
  page: number;
  pageSize: number;
};

export async function fetchLogs(q: LogQuery): Promise<{ rows: LogRow[]; total: number }> {
  const supabase = createClient();

  const { data, error } = await supabase.rpc("get_activity_logs", {
    p_search: q.search.trim() || null,
    p_action: q.action === "all" ? null : q.action,
    p_from: q.dateFrom || null,
    p_to: q.dateTo || null,
    p_limit: q.pageSize,
    p_offset: (q.page - 1) * q.pageSize,
  });

  if (error) throw error;

  const list = (data ?? []) as RpcRow[];
  return {
    total: list.length ? Number(list[0].total_count) : 0,
    rows: list.map((r) => ({
      key: r.log_key,
      action: r.action,
      occurredAt: r.occurred_at,
      actorId: r.actor_id,
      actorName: r.actor_name,
      patientId: r.patient_id,
      patientName: r.patient_name,
      detail: r.detail,
    })),
  };
}
