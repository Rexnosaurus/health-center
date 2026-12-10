// Shared by the Add and Edit Maternal Care pages, so the two can't drift apart:
// option lists, the form-value <-> database-code maps, danger signs, delivery validation
// and the read-only "calculated" answers all live here.
import React from "react";

type FormLike = Record<string, string>;
type Option = { value: string; label: string };
type Coded = Option & { code: string };

/* ------------------------------------------------------------------ */
/* Residency                                                           */
/* ------------------------------------------------------------------ */

// Residency radios store codes: A = Resident, B = Trans-In, C = Trans-Out.
// B and C are the "transferred" statuses, which is when the transfer date applies.
export const isTransferStatus = (value: string) => value === "B" || value === "C";

/* ------------------------------------------------------------------ */
/* Delivery (intrapartum)                                              */
/* ------------------------------------------------------------------ */

export const PLACE_HEALTH_FACILITY = "Health Facility";
export const PLACE_NON_FACILITY = "Non-health Facility";

// The form keeps readable values; `code` is what maternal_care stores.
const OUTCOMES: Coded[] = [
  { value: "Full term", label: "full term", code: "FT" },
  { value: "Pre term", label: "pre term", code: "PT" },
  { value: "fetal death", label: "fetal death", code: "FD" },
  { value: "abortion/miscarriage", label: "abortion/miscarriage", code: "AB" },
];
const DELIVERY_TYPES: Coded[] = [
  { value: "cesarean section", label: "cesarean section", code: "CS" },
  { value: "vaginal delivery", label: "vaginal delivery", code: "VD" },
  { value: "combines vaginal cesarean", label: "combined vaginal cesarean", code: "CVCD" },
];
const SEXES: Coded[] = [
  { value: "Male", label: "Male", code: "M" },
  { value: "Female", label: "Female", code: "F" },
];
const ATTENDANTS: Coded[] = [
  { value: "Doctor", label: "MD - Doctor", code: "MD" },
  { value: "Nurse", label: "RN - Nurse", code: "RN" },
  { value: "Midwife", label: "MW - Midwife", code: "MW" },
  { value: "Others", label: "O - Others", code: "O" },
];
const strip = (list: Coded[]): Option[] => list.map(({ value, label }) => ({ value, label }));
export const DELIVERY_OUTCOME_OPTIONS = strip(OUTCOMES);
export const DELIVERY_TYPE_OPTIONS = strip(DELIVERY_TYPES);
export const NEWBORN_SEX_OPTIONS = strip(SEXES);
export const BIRTH_ATTENDANT_OPTIONS = strip(ATTENDANTS);

const toCode = (list: Coded[], value: string | undefined) =>
  list.find((o) => o.value === value)?.code ?? null;
const fromCode = (list: Coded[], code: unknown) =>
  list.find((o) => o.code === String(code ?? "").trim())?.value ?? "";

// Facility type labels are "1 - Public"; the number is what is stored. Which column it goes to
// depends on the place: Health Facility -> facility_type, Non-health Facility -> delivery_place.
const FACILITY_LABELS: Record<string, Record<number, string>> = {
  [PLACE_HEALTH_FACILITY]: { 1: "1 - Public", 2: "2 - Private" },
  [PLACE_NON_FACILITY]: { 1: "1 - Home", 2: "2 - Others (including emergency transport)" },
};

// delivered_at is one timestamptz in Manila time; the form splits it into a date and a time.
// Midnight is a real time (00:00), so the time is required whenever a date is entered.
export const toDeliveredAt = (date: string, time: string) =>
  date && time ? `${date}T${time}:00+08:00` : null;

export const manilaDateTime = (value: unknown): { date: string; time: string } => {
  const d = value ? new Date(String(value)) : null;
  if (!d || Number.isNaN(d.getTime())) return { date: "", time: "" };
  const parts = Object.fromEntries(
    new Intl.DateTimeFormat("en-CA", {
      timeZone: "Asia/Manila",
      year: "numeric",
      month: "2-digit",
      day: "2-digit",
      hour: "2-digit",
      minute: "2-digit",
      hourCycle: "h23",
    })
      .formatToParts(d)
      .map((part) => [part.type, part.value]),
  );
  return { date: `${parts.year}-${parts.month}-${parts.day}`, time: `${parts.hour}:${parts.minute}` };
};

const DELIVERY_FIELDS = [
  "delivery_outcome",
  "delivery_type",
  "date_of_delivery",
  "time_of_delivery",
  "newborn_sex",
  "newborn_weight_g",
  "place_of_delivery",
  "facility_type",
  "birth_attendant",
];

// Blocking problems. The database ties these together: delivered_at <-> delivery_outcome, and
// exactly one of facility_type / delivery_place once a delivery is recorded.
export function deliveryIssues(f: FormLike): { message: string; keys: string[] }[] {
  if (!DELIVERY_FIELDS.some((k) => String(f[k] ?? "").trim() !== "")) return [];
  const out: { message: string; keys: string[] }[] = [];
  if (!f.date_of_delivery)
    out.push({ message: "Delivery: date of delivery is required once any delivery detail is entered.", keys: ["date_of_delivery"] });
  if (!f.time_of_delivery)
    out.push({ message: "Delivery: time of delivery is required (it is stored together with the date; 12:00 AM is a valid time).", keys: ["time_of_delivery"] });
  if (!f.delivery_outcome)
    out.push({ message: "Delivery: outcome is required once any delivery detail is entered.", keys: ["delivery_outcome"] });
  if (!f.place_of_delivery)
    out.push({ message: "Delivery: place of delivery is required once any delivery detail is entered.", keys: ["place_of_delivery"] });
  else if (!f.facility_type)
    out.push({ message: "Delivery: choose the facility type.", keys: ["facility_type"] });
  return out;
}
// Labels covered by deliveryIssues(); the pages only warn about the other missing details.
export const BLOCKING_DELIVERY_LABELS = [
  "Delivery outcome",
  "Date of delivery",
  "Time of delivery",
  "Place of delivery",
  "Facility type",
];

// The maternal_care columns for the Intrapartum section (same for insert and update).
export function deliveryColumns(f: FormLike) {
  const deliveredAt = toDeliveredAt(f.date_of_delivery, f.time_of_delivery);
  const placeCode = f.facility_type ? Number.parseInt(f.facility_type, 10) : null; // "1 - Public" -> 1
  return {
    delivered_at: deliveredAt,
    delivery_outcome: toCode(OUTCOMES, f.delivery_outcome),
    delivery_type: toCode(DELIVERY_TYPES, f.delivery_type),
    baby_sex: toCode(SEXES, f.newborn_sex),
    birth_weight_g: f.newborn_weight_g ? Number(f.newborn_weight_g) : null,
    facility_type: deliveredAt && f.place_of_delivery === PLACE_HEALTH_FACILITY ? placeCode : null,
    delivery_place: deliveredAt && f.place_of_delivery === PLACE_NON_FACILITY ? placeCode : null,
    birth_attendant: toCode(ATTENDANTS, f.birth_attendant),
    birth_attendant_other:
      f.birth_attendant === "Others" ? (f.other_birth_attendant ?? "").trim() || null : null,
  };
}

// The reverse: form values from a maternal_care row.
export function deliveryFormValues(r: Record<string, unknown>): Record<string, string> {
  const at = manilaDateTime(r.delivered_at);
  const out: Record<string, string> = {
    date_of_delivery: at.date,
    time_of_delivery: at.time,
    delivery_outcome: fromCode(OUTCOMES, r.delivery_outcome),
    delivery_type: fromCode(DELIVERY_TYPES, r.delivery_type),
    newborn_sex: fromCode(SEXES, r.baby_sex),
    newborn_weight_g: r.birth_weight_g == null ? "" : String(r.birth_weight_g),
    birth_attendant: fromCode(ATTENDANTS, r.birth_attendant),
    other_birth_attendant: r.birth_attendant_other == null ? "" : String(r.birth_attendant_other),
    place_of_delivery: "",
    facility_type: "",
  };
  if (r.facility_type != null) {
    out.place_of_delivery = PLACE_HEALTH_FACILITY;
    out.facility_type = FACILITY_LABELS[PLACE_HEALTH_FACILITY][Number(r.facility_type)] ?? "";
  } else if (r.delivery_place != null) {
    out.place_of_delivery = PLACE_NON_FACILITY;
    out.facility_type = FACILITY_LABELS[PLACE_NON_FACILITY][Number(r.delivery_place)] ?? "";
  }
  return out;
}

/* ------------------------------------------------------------------ */
/* Danger signs -> maternal_danger_signs (one row per sign and phase)  */
/* ------------------------------------------------------------------ */

// These are the danger_signs enum labels; the table's danger_sign column stores them as text.
export const DANGER_SIGN_OPTIONS = [
  "New-onset Severe Headache",
  "Visual Disturbances",
  "Severe Epigastric Pain",
];
export const DANGER_SIGN_PHASE = { prenatal: "pre", postpartum: "post" } as const;
export type DangerSignRow = { phase: "pre" | "post"; danger_sign: string };

// Older records kept danger signs as codes on maternal_visits.danger_signs.
const LEGACY_DANGER_CODES: Record<string, string> = {
  A: DANGER_SIGN_OPTIONS[0],
  B: DANGER_SIGN_OPTIONS[1],
  C: DANGER_SIGN_OPTIONS[2],
};

// The form keeps the selected signs of a phase as one "|"-separated string.
export const parseDangerSigns = (value: string) =>
  value.split("|").filter((sign) => DANGER_SIGN_OPTIONS.includes(sign));
export const joinDangerSigns = (signs: Iterable<string>) => {
  const set = new Set(signs);
  return DANGER_SIGN_OPTIONS.filter((sign) => set.has(sign)).join("|");
};

// What the form says should be stored.
export function desiredDangerSigns(f: FormLike): DangerSignRow[] {
  const rows: DangerSignRow[] = [];
  for (const [phase, code] of Object.entries(DANGER_SIGN_PHASE)) {
    if (f[`${phase}_with_danger_signs`] !== "yes") continue;
    for (const sign of parseDangerSigns(f[`${phase}_specify_danger_sign`] ?? ""))
      rows.push({ phase: code, danger_sign: sign });
  }
  return rows;
}

// Form values from stored rows (plus any legacy codes still on the visits).
export function dangerSignFormValues(
  rows: { phase: unknown; danger_sign: unknown }[],
  legacyVisits: { phase: unknown; danger_signs?: unknown }[] = [],
): Record<string, string> {
  const found: Record<"prenatal" | "postpartum", Set<string>> = { prenatal: new Set(), postpartum: new Set() };
  const phaseName = (p: unknown) =>
    p === "pre" || p === "prenatal" ? "prenatal" : p === "post" || p === "postpartum" ? "postpartum" : null;
  for (const r of rows) {
    const phase = phaseName(r.phase);
    const sign = String(r.danger_sign ?? "").trim();
    if (phase && DANGER_SIGN_OPTIONS.includes(sign)) found[phase].add(sign);
  }
  for (const v of legacyVisits) {
    const phase = phaseName(v.phase);
    if (!phase || !Array.isArray(v.danger_signs)) continue;
    for (const code of v.danger_signs) {
      const sign = LEGACY_DANGER_CODES[String(code)] ?? (DANGER_SIGN_OPTIONS.includes(String(code)) ? String(code) : "");
      if (sign) found[phase].add(sign);
    }
  }
  const out: Record<string, string> = {};
  for (const phase of ["prenatal", "postpartum"] as const)
    if (found[phase].size > 0) {
      out[`${phase}_with_danger_signs`] = "yes";
      out[`${phase}_specify_danger_sign`] = joinDangerSigns(found[phase]);
    }
  return out;
}

export function DangerSignChecklist({
  value,
  enabled,
  locked = false,
  className = "",
  onChange,
}: {
  value: string;
  enabled: boolean;
  locked?: boolean;
  className?: string;
  onChange: (value: string) => void;
}) {
  const selected = new Set(parseDangerSigns(value));
  const toggle = (sign: string) => {
    const next = new Set(selected);
    if (next.has(sign)) next.delete(sign);
    else next.add(sign);
    onChange(joinDangerSigns(next));
  };
  return (
    <fieldset
      className={`${className} transition-opacity ${enabled ? "" : "pointer-events-none select-none opacity-50"}`}
      disabled={!enabled || locked}
    >
      <legend className="mb-1 text-xs font-medium uppercase">Specify danger signs</legend>
      <div className="flex flex-col gap-1 text-base normal-case">
        {DANGER_SIGN_OPTIONS.map((sign) => (
          <label key={sign} className="flex items-center gap-2">
            <input
              type="checkbox"
              className="h-4 w-4 accent-pink-600"
              checked={selected.has(sign)}
              onChange={() => toggle(sign)}
            />
            {sign}
          </label>
        ))}
      </div>
    </fieldset>
  );
}

/* ------------------------------------------------------------------ */
/* Answers the database derives itself (shown read-only, never stored) */
/* ------------------------------------------------------------------ */

type Phase = "prenatal" | "postpartum";

export const countVisits = (f: FormLike, phase: Phase, count: number) =>
  Array.from({ length: count }, (_, i) => i + 1).filter(
    (i) => String(f[`${phase}_visit${i}_date`] ?? "").trim() !== "",
  ).length;

// "Completed 8ANC / 4PNC?" comes from the number of visits entered.
export const completedAnswer = (visits: number, needed: number): "" | "yes" | "no" =>
  visits === 0 ? "" : visits >= needed ? "yes" : "no";

// "With elevated BP?" comes from the readings: systolic >= 140 or diastolic >= 90
// (the same rule as maternal_visits.high_bp).
export const elevatedBpAnswer = (f: FormLike, phase: Phase, count: number): "" | "yes" | "no" => {
  let anyBp = false;
  let elevated = false;
  for (let i = 1; i <= count; i++) {
    const sys = Number(f[`${phase}_visit${i}_systolic`]);
    const dia = Number(f[`${phase}_visit${i}_diastolic`]);
    if (sys || dia) anyBp = true;
    if (sys >= 140 || dia >= 90) elevated = true;
  }
  return !anyBp ? "" : elevated ? "yes" : "no";
};

/* ------------------------------------------------------------------ */
/* Supplement visit date gaps (IFA / MM / Calcium / Postpartum IFA)     */
/* ------------------------------------------------------------------ */

// Prenatal supplements: the gap comes from the trimester shown on each visit label, e.g. IFA
// "Visit 1 (1st tri)", "Visit 2 (2nd tri)", "Visit 3 (2nd tri)". Tune these two numbers.
export const GAP_SAME_TRIMESTER_DAYS = 14; // e.g. Visit 2 -> Visit 3 (both 2nd tri)
export const GAP_NEXT_TRIMESTER_DAYS = 28; // e.g. Visit 1 -> Visit 2 (1st -> 2nd tri)
// Postpartum IFA: the gap is the number of tablets given at the previous visit, at this many
// tablets per day (1 tablet a day, so 30 tabs last 30 days).
export const POSTPARTUM_TABLETS_PER_DAY = 1;

// visit number -> trimester, copied from the form labels.
const IRON_TRIMESTER: Record<number, number> = { 1: 1, 2: 2, 3: 2, 4: 3, 5: 3, 6: 3 };
const CALCIUM_TRIMESTER: Record<number, number> = { 2: 2, 3: 2, 4: 3 };

const shiftDaysISO = (iso: string, days: number) => {
  const [y, m, d] = iso.split("-").map(Number);
  return new Date(Date.UTC(y, m - 1, d + days)).toISOString().slice(0, 10);
};

type Series = {
  visit: number;
  visits: number[];
  keyOf: (n: number) => string;
  // Days that must pass after visit `a` before visit `b` (the next one in the series).
  daysAfter: (a: number, b: number) => number;
};

function supplementSeries(name: string, f: FormLike): Series | null {
  const trimesterSeries = (visit: number, keyOf: (n: number) => string, tri: Record<number, number>): Series => ({
    visit,
    visits: Object.keys(tri).map(Number).sort((a, b) => a - b),
    keyOf,
    daysAfter: (a, b) => (tri[b] > tri[a] ? GAP_NEXT_TRIMESTER_DAYS : GAP_SAME_TRIMESTER_DAYS),
  });
  let m = /^(ifa|mm)_visit(\d)_date$/.exec(name);
  if (m) {
    const prefix = m[1];
    return trimesterSeries(Number(m[2]), (n) => `${prefix}_visit${n}_date`, IRON_TRIMESTER);
  }
  m = /^calcium_visit(\d)_date$/.exec(name);
  if (m) return trimesterSeries(Number(m[1]), (n) => `calcium_visit${n}_date`, CALCIUM_TRIMESTER);
  m = /^postpartum_ifa_visit(\d)_date$/.exec(name);
  if (m)
    return {
      visit: Number(m[1]),
      visits: [1, 2, 3],
      keyOf: (n) => `postpartum_ifa_visit${n}_date`,
      // Tablets handed out at the previous visit have to run out before the next one.
      daysAfter: (a) => Math.ceil((Number(f[`postpartum_ifa_visit${a}_tabs`]) || 0) / POSTPARTUM_TABLETS_PER_DAY),
    };
  return null;
}

// Earliest / latest date a supplement visit may take, given the visits already entered
// before and after it. Returns {} for any field that isn't a supplement visit date.
export function supplementDateLimits(name: string, f: FormLike): { min?: string; max?: string } {
  const series = supplementSeries(name, f);
  if (!series) return {};
  const { visit, visits, keyOf, daysAfter } = series;
  // Total days required between two visits, counting every visit in between.
  const span = (a: number, b: number) => {
    const between = visits.filter((v) => v >= a && v <= b);
    let total = 0;
    for (let i = 1; i < between.length; i++) total += daysAfter(between[i - 1], between[i]);
    return total;
  };
  const out: { min?: string; max?: string } = {};
  for (const p of visits.filter((v) => v < visit).reverse()) {
    const date = String(f[keyOf(p)] ?? "");
    if (date) {
      out.min = shiftDaysISO(date, span(p, visit));
      break;
    }
  }
  for (const n of visits.filter((v) => v > visit)) {
    const date = String(f[keyOf(n)] ?? "");
    if (date) {
      out.max = shiftDaysISO(date, -span(visit, n));
      break;
    }
  }
  return out;
}

// Save check: any entered supplement visit that is closer to the previous one than allowed.
export function supplementGapIssues(f: FormLike, names: string[]): { message: string; keys: string[] }[] {
  const out: { message: string; keys: string[] }[] = [];
  for (const name of names) {
    const date = String(f[name] ?? "");
    const { min } = supplementDateLimits(name, f);
    if (date && min && date < min)
      out.push({
        message: `${name.replaceAll("_", " ")} must be on or after ${min} (${
          name.startsWith("postpartum") ? "the previous visit's tablets must run out first" : "spaced from the previous visit by trimester"
        }).`,
        keys: [name],
      });
  }
  return out;
}