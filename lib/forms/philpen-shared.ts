// Shared by the Add and Edit PhilPEN pages: how blood sugar readings map to the philpen_bsl table.
//
// philpen_bsl holds one row per reading: type ('fasting' | 'random', empty for HbA1c),
// units ('mg/dL' | 'mmol/L' | 'HbA1c') and the numeric value. Reading 1 is the first row
// (lowest id) and the confirmatory repeat, if any, the second.

type FormLike = Record<string, string>;

export type BslRow = { type: "fasting" | "random" | null; units: string; value: number };

const UNITS = ["mg/dL", "mmol/L", "HbA1c"];
const TYPE_TO_DB = { Fasting: "fasting", Random: "random" } as const;
const TYPE_TO_FORM = { fasting: "Fasting", random: "Random" } as const;

// Rows the form wants stored (empty when no reading was entered).
export function bslRowsFromForm(f: FormLike): BslRow[] {
  const units = f.bs_unit;
  if (!UNITS.includes(units)) return [];
  const rows: BslRow[] = [];
  for (const n of [1, 2]) {
    const raw = f[`bs${n}_value`];
    const value = raw ? parseFloat(raw) : NaN;
    if (!Number.isFinite(value)) continue;
    const type = units === "HbA1c" ? null : (TYPE_TO_DB[f[`bs${n}_type`] as keyof typeof TYPE_TO_DB] ?? null);
    rows.push({ type, units, value: Math.round(value * 100) / 100 });
  }
  return rows;
}

// Form values from stored rows, ordered by id (reading 1 first).
export function bslFormValues(rows: { type?: unknown; units?: unknown; value?: unknown }[]): Record<string, string> {
  const out: Record<string, string> = {};
  rows.slice(0, 2).forEach((r, i) => {
    const n = i + 1;
    if (n === 1) out.bs_unit = String(r.units ?? "");
    out[`bs${n}_value`] = r.value == null ? "" : String(Number(r.value));
    out[`bs${n}_type`] = TYPE_TO_FORM[r.type as keyof typeof TYPE_TO_FORM] ?? "";
  });
  return out;
}

// Same signature for what the form holds and what the table holds, so "changed?" is a string compare.
export const bslSignature = (rows: { type?: unknown; units?: unknown; value?: unknown }[]) =>
  JSON.stringify(rows.slice(0, 2).map((r) => [r.type ?? null, String(r.units ?? ""), Number(r.value)]));
