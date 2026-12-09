import { createClient } from "@/lib/supabase/client";
import SupabaseDB from "@/lib/utils/db/SupabaseDB";
import type DatabaseInterface from "@/lib/utils/db/DatabaseInterface";

const db: DatabaseInterface = new SupabaseDB(createClient());

export interface SearchParams {
  search: string;
  date: string;
  page: number;
  pageSize: number;
}

export interface SearchResult<T> {
  rows: T[];
  total: number;
}

interface SearchSource<TDb, TRow> {
  rpc: string;
  map: (row: TDb) => TRow;
}

interface MaternalDbRow {
  maternal_care_id: number;
  patient_id: number;
  date_registered: string;
  patient_name: string;
  address: string;
  age: number;
  age_group: string | null;
  lmp: string | null;
  edd: string | null;
  gravida: number | null;
  parity: number | null;
  anc_visits: number;
  pnc_visits: number;
  anc_high_bp: boolean;
  completed_8anc: boolean;
  iron_regimen: "ifa" | "mm" | null;
  status: string;
  date_delivered: string | null;
  total_count: number;
}

export interface MaternalRow {
  id: number;
  patientId: number;
  dateRegistered: string;
  name: string;
  address: string;
  age: number;
  ageGroup: string | null;
  lmp: string | null;
  edd: string | null;
  gravida: number | null;
  parity: number | null;
  ancVisits: number;
  pncVisits: number;
  ancHighBp: boolean;
  completed8anc: boolean;
  ironRegimen: "ifa" | "mm" | null;
  status: string;
  dateDelivered: string | null;
}

interface PhilpenDbRow {
  id: number;
  patient_id: number;
  patient_name: string;
  address: string;
  cardiovascular_risk_factors: string | null;
  assessment_date: string;
  bmi: number | string | null;
  total_count: number;
}

export interface PhilpenRow {
  id: number;
  patientId: number;
  name: string;
  address: string;
  riskFactors: string;
  assessmentDate: string;
  bmi: number | null;
}

interface PatientDbRow {
  patient_id: number;
  patient_name: string;
  address: string;
  age: number;
  sex: string;
  contact_number: string | null;
  date_registered: string;
  total_count: number;
}

export interface PatientRow {
  id: number;
  name: string;
  address: string;
  age: number;
  sex: string;
  contactNumber: string;
  dateRegistered: string;
}

const toMaternal = (r: MaternalDbRow): MaternalRow => ({
  id: Number(r.maternal_care_id),
  patientId: Number(r.patient_id),
  dateRegistered: r.date_registered,
  name: r.patient_name,
  address: r.address,
  age: r.age,
  ageGroup: r.age_group,
  lmp: r.lmp,
  edd: r.edd,
  gravida: r.gravida,
  parity: r.parity,
  ancVisits: Number(r.anc_visits),
  pncVisits: Number(r.pnc_visits),
  ancHighBp: r.anc_high_bp,
  completed8anc: r.completed_8anc,
  ironRegimen: r.iron_regimen,
  status: r.status,
  dateDelivered: r.date_delivered,
});

const toPhilpen = (r: PhilpenDbRow): PhilpenRow => ({
  id: Number(r.id),
  patientId: Number(r.patient_id),
  name: r.patient_name,
  address: r.address,
  riskFactors: r.cardiovascular_risk_factors ?? "",
  assessmentDate: r.assessment_date,
  bmi: r.bmi === null ? null : Number(r.bmi),
});

const toPatient = (r: PatientDbRow): PatientRow => ({
  id: Number(r.patient_id),
  name: r.patient_name,
  address: r.address,
  age: r.age,
  sex: r.sex,
  contactNumber: r.contact_number ?? "—",
  dateRegistered: r.date_registered,
});

export const SEARCH_SOURCES = {
  maternal: { rpc: "search_maternal_care", map: toMaternal },
  philpen: { rpc: "search_risk_assessments", map: toPhilpen },
  patients: { rpc: "search_patients", map: toPatient },
} satisfies Record<string, SearchSource<never, unknown>>;

export type SearchSourceKey = keyof typeof SEARCH_SOURCES;
export type RowOf<K extends SearchSourceKey> = ReturnType<
  (typeof SEARCH_SOURCES)[K]["map"]
>;

export async function searchRecords<K extends SearchSourceKey>(
  source: K,
  { search, date, page, pageSize }: SearchParams,
): Promise<SearchResult<RowOf<K>>> {
  const { rpc, map } = SEARCH_SOURCES[source] as unknown as SearchSource<
    { total_count: number },
    RowOf<K>
  >;

  const result = await db.rpc(rpc, {
    p_search: search.trim() === "" ? null : search.trim(),
    p_date: date === "" ? null : date,
    p_limit: pageSize,
    p_offset: (Math.max(page, 1) - 1) * pageSize,
  });

  if (result.error) throw result.error;

  const data = (result.data ?? []) as { total_count: number }[];
  return {
    rows: data.map(map),
    total: data.length > 0 ? Number(data[0].total_count) : 0,
  };
}