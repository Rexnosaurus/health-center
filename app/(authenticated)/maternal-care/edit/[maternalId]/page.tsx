"use client";

import React, { Suspense, useEffect, useRef, useState, useSyncExternalStore } from "react";
import { useParams } from "next/navigation";
import { createClient } from "@/lib/supabase/client";
import BannerCard from "@/components/layout/banner-card";
import {
  FileUser,
  ClipboardPlus,
  FlaskConical,
  HeartHandshake,
  BookHeart,
  Baby,
  Syringe,
  PillBottle,
} from "lucide-react";
import { revealField, Field, RadioField, SelectField, LockedFieldsProvider } from "@/components/forms/form-fields";

const supabase = createClient();

//TODO
// Media Query
// radio function (Styled Radio Button for the field)
// Transitions
// GoTo Scroll
const PARTS = [
  {
    id: 1,
    title: "Patient header",
    heading: "Client information",
    hint: "DOH TCL columns 1-13",
    icon: FileUser,
  },
  {
    id: 2,
    title: "Pre Natal Care Part 1",
    heading: "Pre Natal Care Part 1",
    hint: "8ANC visits, danger signs, BMI, Td vaccines",
    icon: ClipboardPlus,
  },
  {
    id: 3,
    title: "Pre Natal Care Part 2",
    heading: "Pre Natal Care Part 2",
    hint: "Deworming, IFA, MM, Calcium Carbonate",
    icon: ClipboardPlus,
  },
  {
    id: 4,
    title: "Laboratory Screenings",
    heading: "LABORATORY SCREENINGS",
    hint: "",
    icon: FlaskConical,
  },
  {
    id: 5,
    title: "Intrapartum Care",
    heading: "INTRAPARTUM CARE",
    hint: "Delivery outcome, type, birth weight, place, attendant",
    icon: BookHeart,
  },
  {
    id: 6,
    title: "Postpartum Care",
    heading: "Postpartum Care (4PNC)",
    hint: "4 visits, IFA, Vitamin A",
    icon: HeartHandshake,
  },
];

/* ------------------------------------------------------------------ */
/* Input validation helpers                                            */
/* ------------------------------------------------------------------ */

type Sanitized = { value: string; notice?: string };
// `short` is the wording used under a narrow field; `message` is used everywhere else.
type Check = { message: string; short?: string; soft?: boolean } | null;
// `field` is the name of the input to bring into view when this blocks a save.
type Issue = { part: number; message: string; field?: string };

const range = (n: number) => Array.from({ length: n }, (_, i) => i + 1);

// Runs on every keystroke: strips characters that are never allowed.
const NAME_MAX_LENGTH = 50;

// Names: letters (accented ones too, e.g. ñ), spaces, hyphens, apostrophes and periods.
// Digits, brackets and other symbols are removed as they are typed.
const sanitizeName = (raw: string): Sanitized => {
  const value = raw
    .replace(/[^\p{L}\p{M} .'’-]/gu, "")
    .replace(/^[\s.'’-]+/, "") // cannot start with a space or punctuation
    .replace(/\s{2,}/g, " ") // single spaces only
    .replace(/([.'’-])\1+/g, "$1") // no doubled punctuation ("--", "..", "''")
    .slice(0, NAME_MAX_LENGTH);
  if (/[^\p{L}\p{M} .'’-]/u.test(raw))
    return {
      value,
      notice:
        "Letters, spaces, hyphens, apostrophes and periods only.",
    };
  if (raw.length > NAME_MAX_LENGTH)
    return { value, notice: `Names are limited to ${NAME_MAX_LENGTH} characters.` };
  return { value };
};

// Addresses: letters, numbers, spaces and , . - ' # / ( ) & : ;
const ADDRESS_MAX_LENGTH = 200;
const ADDRESS_ILLEGAL = /[^\p{L}\p{M}\p{N} ,.'’#/()&:;-]/u;
const sanitizeAddress = (raw: string): Sanitized => {
  const value = raw
    .replace(/[^\p{L}\p{M}\p{N} ,.'’#/()&:;-]/gu, "")
    .replace(/^\s+/, "")
    .replace(/\s{2,}/g, " ")
    .slice(0, ADDRESS_MAX_LENGTH);
  if (ADDRESS_ILLEGAL.test(raw))
    return {
      value,
      notice: "Symbols like [ ] { } < > | @ $ % * are not allowed.",
    };
  if (raw.length > ADDRESS_MAX_LENGTH)
    return { value, notice: `Addresses are limited to ${ADDRESS_MAX_LENGTH} characters.` };
  return { value };
};

// Name rules shared by every name field (shown once the user leaves the field).
const checkName = (v: string, label: string): Check => {
  if (!/\p{L}/u.test(v))
    return { message: `${label} must contain at least one letter.`, soft: true };
  if (/[-'’]$/.test(v.trim()))
    return { message: `${label} cannot end with a hyphen or apostrophe.`, soft: true };
  return null;
};

const checkAddress = (v: string): Check => {
  if (!/\p{L}/u.test(v))
    return { message: "Address must contain letters, not just numbers or symbols.", soft: true };
  if (v.trim().length < 5)
    return { message: "Enter the complete address.", soft: true };
  return null;
};

// Gravida counts the current pregnancy, so it starts at 1: 0 is clamped up to 1.
const sanitizeGravida = (raw: string): Sanitized => {
  const digits = raw.replace(/\D/g, "").slice(0, 2);
  if (digits === "") return { value: "" };
  const n = Number(digits);
  if (n < 1)
    return { value: "1", notice: "Gravida starts at 1." };
  return { value: String(n) };
};

// Parity can be 0 (no previous birth past viability).
const sanitizeParity = (raw: string): Sanitized => {
  const digits = raw.replace(/\D/g, "").slice(0, 2);
  return { value: digits === "" ? "" : String(Number(digits)) };
};

// Free-text remarks: no markup or bracket characters, no control characters.
const REMARKS_MAX_LENGTH = 500;
const sanitizeRemarks = (raw: string): Sanitized => {
  const value = raw
    .replace(/[<>{}[\]\\|^~`\u0000-\u001F]/g, "")
    .replace(/^\s+/, "")
    .replace(/\s{2,}/g, " ")
    .slice(0, REMARKS_MAX_LENGTH);
  if (/[<>{}[\]\\|^~`]/.test(raw))
    return { value, notice: "Symbols like < > { } [ ] | ^ ~ are not allowed." };
  if (raw.length > REMARKS_MAX_LENGTH)
    return { value, notice: `Remarks are limited to ${REMARKS_MAX_LENGTH} characters.` };
  return { value };
};

const sanitizeHeight = (raw: string): Sanitized => {
  const digits = raw.replace(/\D/g, "");
  const value = digits.replace(/^0+/, "").slice(0, 3);
  if (digits !== raw)
    return { value, notice: "Numbers only (no negative values or symbols)." };
  return { value };
};

// Digits with at most one decimal place (e.g. 62.5).
const sanitizeWeight = (raw: string): Sanitized => {
  const cleaned = raw.replace(/[^\d.]/g, "");
  const [intPart, ...rest] = cleaned.split(".");
  const int = intPart.replace(/^0+(?=\d)/, "").slice(0, 3);
  const value = rest.length ? `${int}.${rest.join("").slice(0, 1)}` : int;
  if (cleaned !== raw)
    return { value, notice: "Numbers only (no negative values or letters)." };
  return { value };
};

// Whole, non-negative numbers (BP readings, tablet counts, gravida, parity,
// birth weight): digits only, no leading zeros.
const sanitizeWholeNumber = (raw: string, maxLength = 3): Sanitized => ({
  value: raw.replace(/\D/g, "").replace(/^0+(?=\d)/, "").slice(0, maxLength),
});

// Calcium Carbonate starts at the 2nd prenatal visit, so its fields are named after the
// visit they belong to (calcium_visit2_date ... calcium_visit4_date).
const CALCIUM_VISITS = [2, 3, 4];

const WHOLE_NUMBER_FIELDS = [
  "newborn_weight_g",
  ...range(8).flatMap((n) => [`prenatal_visit${n}_systolic`, `prenatal_visit${n}_diastolic`]),
  ...range(4).flatMap((n) => [`postpartum_visit${n}_systolic`, `postpartum_visit${n}_diastolic`]),
  ...range(6).map((n) => `ifa_visit${n}_tabs`),
  ...range(6).map((n) => `mm_visit${n}_tabs`),
  ...CALCIUM_VISITS.map((n) => `calcium_visit${n}_tabs`),
  ...range(3).map((n) => `postpartum_ifa_visit${n}_tabs`),
];

const SANITIZERS: Record<string, (raw: string) => Sanitized> = {
  last_name: sanitizeName,
  first_name: sanitizeName,
  middle_initial: sanitizeName,
  address: sanitizeAddress,
  other_birth_attendant: sanitizeName,
  height_cm: sanitizeHeight,
  weight_kg: sanitizeWeight,
  gravida: sanitizeGravida,
  parity: sanitizeParity,
  // Birth weight is at most 4 digits (grams); BP readings and tablet counts at most 3.
  ...Object.fromEntries(
    WHOLE_NUMBER_FIELDS.map((name) => [
      name,
      (raw: string) =>
        sanitizeWholeNumber(raw, name === "newborn_weight_g" ? 4 : 3),
    ]),
  ),
  ...Object.fromEntries(
    [
      "prenatal_remarks",
      "lab_remarks",
      "delivery_remarks",
      "postpartum_remarks",
    ].map((name) => [name, sanitizeRemarks]),
  ),
};

// Free-text fields get their leading/trailing spaces trimmed when the user leaves them.
const TRIM_ON_BLUR = new Set<string>([
  "last_name",
  "first_name",
  "middle_initial",
  "address",
  "other_birth_attendant",
  "prenatal_remarks",
  "lab_remarks",
  "delivery_remarks",
  "postpartum_remarks",
]);

// Rule checks on the current value. `soft` errors only show once the user
// leaves the field, because the value may still be on its way to being valid
// (e.g. typing "1" on the way to "150").
function checkField(
  name: string,
  v: string,
  ctx?: Record<string, string>,
): Check {
  if (!v) return null;
  switch (name) {
    case "last_name":
      return checkName(v, "Last name");
    case "first_name":
      return checkName(v, "First name");
    case "middle_initial":
      return checkName(v, "Middle name");
    case "address":
      return checkAddress(v);
    case "height_cm": {
      const n = Number(v);
      if (n > 270) return { message: "Height must be between 81 and 270 cm.", short: "81-270 cm" };
      if (n < 81)
        return { message: "Height must be between 81 and 270 cm.", short: "81-270 cm", soft: true };
      return null;
    }
    case "weight_kg": {
      const n = Number(v);
      if (Number.isNaN(n))
        return { message: "Enter a valid number.", short: "Invalid number", soft: true };
      if (n > 300) return { message: "Weight must be between 30 and 300 kg.", short: "30-300 kg" };
      if (n <= 30)
        return { message: "Weight must be above 30 kg.", short: "Above 30 kg", soft: true };
      return null;
    }
    case "gravida": {
      const n = Number(v);
      if (n < 1) return { message: "Gravida must be at least 1.", short: "Min. 1" };
      if (n > 20) return { message: "Gravida cannot be greater than 20.", short: "Max. 20" };
      return null;
    }
    case "parity": {
      const n = Number(v);
      if (n > 20) return { message: "Parity cannot be greater than 20.", short: "Max. 20" };
      if (ctx?.gravida && n > Number(ctx.gravida))
        return { message: "Parity cannot be greater than gravida.", short: "Above gravida", soft: true };
      return null;
    }
    case "newborn_weight_g": {
      const n = Number(v);
      if (n > 8000)
        return { message: "Birth weight must be 100 to 8,000 g.", short: "100-8,000 g" };
      if (n < 100)
        return { message: "Birth weight must be 100 to 8,000 g.", short: "100-8,000 g", soft: true };
      return null;
    }
  }
  // Blood pressure readings (prenatal and postpartum visits).
  if (name.endsWith("_systolic")) {
    const n = Number(v);
    if (n > 300) return { message: "Systolic must be 50 to 300 mmHg.", short: "50-300 mmHg" };
    if (n < 50) return { message: "Systolic must be 50 to 300 mmHg.", short: "50-300 mmHg", soft: true };
    return null;
  }
  if (name.endsWith("_diastolic")) {
    const n = Number(v);
    if (n > 200) return { message: "Diastolic must be 30 to 200 mmHg.", short: "30-200 mmHg" };
    if (n < 30) return { message: "Diastolic must be 30 to 200 mmHg.", short: "30-200 mmHg", soft: true };
    const sys = Number(ctx?.[name.replace("_diastolic", "_systolic")]);
    if (sys && n >= sys)
      return { message: "Diastolic must be lower than systolic.", short: "Below systolic", soft: true };
    return null;
  }
  return null;
}

// Patient name and address are read-only here, so only the editable measurements are checked.
const CHECKED_FIELDS = ["height_cm", "weight_kg"] as const;

// Inline error for "number must be greater than 0" fields.
const positiveError = (v: string) =>
  v !== "" && !(Number(v) > 0) ? "Must be greater than 0." : "";

// Today in Manila as YYYY-MM-DD. Only call this from event handlers and effects; during
// render use useTodayISO() so server and client agree and render stays pure.
const getTodayISO = () =>
  new Date().toLocaleDateString("en-CA", { timeZone: "Asia/Manila" });

// Reads the clock as an external store: "" on the server and during hydration, then today's
// date once mounted, re-checked every minute so it rolls over at midnight.
const subscribeToClock = (onChange: () => void) => {
  const id = setInterval(onChange, 60_000);
  return () => clearInterval(id);
};
const useTodayISO = () => useSyncExternalStore(subscribeToClock, getTodayISO, () => "");

// Stops the keys a number input would otherwise accept (negative sign, exponent, decimals).
const blockNonDigitKeys = (e: React.KeyboardEvent<HTMLInputElement>) => {
  if (["-", "+", "e", "E", ".", ","].includes(e.key)) e.preventDefault();
};

// Date inputs that record something that already happened, so they can't be in
// the future. `edd` is left out: it is calculated and is normally ahead of today.
const PAST_DATE_FIELDS = new Set<string>([
  "assessment_date",
  "birth_date",
  "lmp",
  ...range(8).map((n) => `prenatal_visit${n}_date`),
  "prenatal_date_referred",
  "prenatal_residency_date",
  ...range(5).map((n) => `td${n}_date`),
  "deworming_date_given",
  ...range(6).map((n) => `ifa_visit${n}_date`),
  "ifa_date_completed",
  ...range(6).map((n) => `mm_visit${n}_date`),
  "mm_date_completed",
  ...CALCIUM_VISITS.map((n) => `calcium_visit${n}_date`),
  "calcium_date_completed",
  "cbc_date_screened",
  "gestational_diabetes_date_screened",
  "hepatitis_b_date_screened",
  "hiv_date_screened",
  "syphilis_date_screened",
  "syphilis_confirmatory_date",
  "date_of_delivery",
  ...range(4).map((n) => `postpartum_visit${n}_date`),
  "postpartum_date_referred",
  "postpartum_residency_date",
  ...range(3).map((n) => `postpartum_ifa_visit${n}_date`),
  "postpartum_ifa_date_completed",
  "vitamin_a_date_completed",
]);

// Postpartum dates other than the check-up visits. None of them can fall before the
// date of delivery.
const POST_DELIVERY_DATES: [string, string][] = [
  ...range(3).map((n): [string, string] => [`postpartum_ifa_visit${n}_date`, `Postpartum IFA visit ${n}`]),
  ["postpartum_ifa_date_completed", "Postpartum IFA completion"],
  ["vitamin_a_date_completed", "Vitamin A completion"],
  ["postpartum_date_referred", "Postpartum high-BP referral"],
  ["postpartum_residency_date", "Postpartum transfer"],
];
const POST_DELIVERY_KEYS = new Set(POST_DELIVERY_DATES.map(([key]) => key));

// Earliest date any date field accepts (typed years like 0002 are clamped up to this on blur).
const MIN_DATE = "1900-01-01";

// Fields that live in parts 2-6; everything else is part 1 (client information).
const PART_FIELDS: Record<number, string[]> = {
  2: [
    ...range(8).flatMap((n) => [`prenatal_visit${n}_date`, `prenatal_visit${n}_systolic`, `prenatal_visit${n}_diastolic`]),
    "prenatal_date_referred",
    "prenatal_residency_date",
    ...range(5).map((n) => `td${n}_date`),
  ],
  3: [
    "deworming_date_given",
    ...range(6).flatMap((n) => [`ifa_visit${n}_date`, `ifa_visit${n}_tabs`, `mm_visit${n}_date`, `mm_visit${n}_tabs`]),
    ...CALCIUM_VISITS.flatMap((n) => [`calcium_visit${n}_date`, `calcium_visit${n}_tabs`]),
    "ifa_date_completed",
    "mm_date_completed",
    "calcium_date_completed",
  ],
  4: [
    "cbc_date_screened",
    "gestational_diabetes_date_screened",
    "hepatitis_b_date_screened",
    "hiv_date_screened",
    "syphilis_date_screened",
    "syphilis_confirmatory_date",
  ],
  5: ["date_of_delivery", "newborn_weight_g"],
  6: [
    ...range(4).flatMap((n) => [`postpartum_visit${n}_date`, `postpartum_visit${n}_systolic`, `postpartum_visit${n}_diastolic`]),
    ...range(3).flatMap((n) => [`postpartum_ifa_visit${n}_date`, `postpartum_ifa_visit${n}_tabs`]),
    "postpartum_date_referred",
    "postpartum_residency_date",
    "postpartum_ifa_date_completed",
    "vitamin_a_date_completed",
  ],
};

const partOf = (key: string): number =>
  Number(
    Object.entries(PART_FIELDS).find(([, keys]) => keys.includes(key))?.[0] ?? 1,
  );

const EMPTY_FIELDS = {
  // Additional fields required for complete form binding and validation
  gravida: "",
  parity: "",
  age: "",
  bmi: "",
  iron_regimen: "",
  prenatal_visit1_systolic: "",
  prenatal_visit1_diastolic: "",
  prenatal_visit2_systolic: "",
  prenatal_visit2_diastolic: "",
  prenatal_visit3_systolic: "",
  prenatal_visit3_diastolic: "",
  prenatal_visit4_systolic: "",
  prenatal_visit4_diastolic: "",
  prenatal_visit5_systolic: "",
  prenatal_visit5_diastolic: "",
  prenatal_visit6_systolic: "",
  prenatal_visit6_diastolic: "",
  prenatal_visit7_systolic: "",
  prenatal_visit7_diastolic: "",
  prenatal_visit8_systolic: "",
  prenatal_visit8_diastolic: "",
  prenatal_weight: "",
  prenatal_bmi: "",
  prenatal_remarks: "",
  ifa_visit1_tabs: "",
  ifa_visit2_tabs: "",
  ifa_visit3_tabs: "",
  ifa_visit4_tabs: "",
  ifa_visit5_tabs: "",
  ifa_visit6_tabs: "",
  mm_visit1_tabs: "",
  mm_visit2_tabs: "",
  mm_visit3_tabs: "",
  mm_visit4_tabs: "",
  mm_visit5_tabs: "",
  mm_visit6_tabs: "",
  calcium_visit2_tabs: "",
  calcium_visit3_tabs: "",
  calcium_visit4_tabs: "",
  birth_weight_category: "",
  delivery_remarks: "",
  postpartum_visit1_systolic: "",
  postpartum_visit1_diastolic: "",
  postpartum_visit2_systolic: "",
  postpartum_visit2_diastolic: "",
  postpartum_visit3_systolic: "",
  postpartum_visit3_diastolic: "",
  postpartum_visit4_systolic: "",
  postpartum_visit4_diastolic: "",
  postpartum_ifa_visit1_tabs: "",
  postpartum_ifa_visit2_tabs: "",
  postpartum_ifa_visit3_tabs: "",
  postpartum_remarks: "",
  //patient info
  patient_no: "",
  family_serial_no: "",
  last_name: "",
  first_name: "",
  middle_initial: "",
  address: "",
  birth_date: "",
  lmp: "",
  edd: "",
  sex: "",
  height_cm: "",
  weight_kg: "",
  agegroup: "",

  //prenatalpart1
  assessment_date: "",
  prenatal_visit1_date: "",
  prenatal_visit2_date: "",
  prenatal_visit3_date: "",
  prenatal_visit4_date: "",
  prenatal_visit5_date: "",
  prenatal_visit6_date: "",
  prenatal_visit7_date: "",
  prenatal_visit8_date: "",
  prenatal_completed_8anc: "",
  BPsigns: "",
  prenatal_high_bp_referred: "",
  prenatal_date_referred: "",
  prenatal_with_elevated_bp: "",
  prenatal_with_danger_signs: "",
  prenatal_specify_danger_sign: "",
  prenatal_residency_status: "",
  prenatal_residency_date: "",
  td1_date: "",
  td2_date: "",
  td3_date: "",
  td4_date: "",
  td5_date: "",

  //prenatalpart2
  deworming_tablet_2nd_trimester: "",
  deworming_date_given: "",
  ifa_visit1_date: "",
  ifa_visit2_date: "",
  ifa_visit3_date: "",
  ifa_visit4_date: "",
  ifa_visit5_date: "",
  ifa_visit6_date: "",
  ifa_completed: "",
  ifa_date_completed: "",
  mm_visit1_date: "",
  mm_visit2_date: "",
  mm_visit3_date: "",
  mm_visit4_date: "",
  mm_visit5_date: "",
  mm_visit6_date: "",
  mm_completed: "",
  mm_date_completed: "",
  calcium_visit2_date: "",
  calcium_visit3_date: "",
  calcium_visit4_date: "",
  calcium_completed: "",
  calcium_date_completed: "",

  //laboratoryscreenings
  cbc_date_screened: "",
  cbc_result: "",
  gestational_diabetes_date_screened: "",
  gestational_diabetes_result: "",
  hepatitis_b_date_screened: "",
  hepatitis_b_result: "",
  hiv_date_screened: "",
  hiv_result: "",
  syphilis_date_screened: "",
  syphilis_result: "",
  syphilis_confirmatory_date: "",
  syphilis_confirmatory_result: "",
  benzathine_penicillin_given: "",
  lab_remarks: "",

  //intrapartum
  deliverydate: "",
  delivery_outcome: "",
  delivery_type: "",
  date_of_delivery: "",
  time_of_delivery: "",
  newborn_weight_g: "",
  place_of_delivery: "",
  facility_type: "",
  newborn_sex: "",
  birth_attendant: "",
  other_birth_attendant: "",

  //postnatal
  postpartum_visit1_date: "",
  postpartum_visit2_date: "",
  postpartum_visit3_date: "",
  postpartum_visit4_date: "",
  postpartum_completed_8anc: "",
  postpartum_with_elevated_bp: "",
  postpartum_high_bp_referred: "",
  postpartum_date_referred: "",
  postpartum_with_danger_signs: "",
  postpartum_specify_danger_sign: "",
  postpartum_residency_status: "",
  postpartum_residency_date: "",
  postpartum_ifa_visit1_date: "",
  postpartum_ifa_visit2_date: "",
  postpartum_ifa_visit3_date: "",
  postpartum_ifa_completed: "",
  postpartum_ifa_date_completed: "",
  vitamin_a_completed: "",
  vitamin_a_date_completed: "",
};
// Residency radio values are stored as codes: A = Resident, B = Trans-In, C = Trans-Out.
// B and C are the "transferred" statuses, which is when the transfer date applies.
const isTransferStatus = (value: string) => value === "B" || value === "C";

// Danger signs are stored on maternal_visits.danger_signs as a text[] of these codes.
// The form keeps the selected codes as a comma-separated string (e.g. "A,C").
const DANGER_SIGN_OPTIONS = [
  { code: "A", label: "Severe Headache" },
  { code: "B", label: "Visual Disturbances" },
  { code: "C", label: "Severe Epigastric Pain" },
];

// "Place of delivery" decides which column the facility / place code is written to:
// Health Facility -> maternal_care.facility_type, Non-health Facility -> delivery_place.
const FACILITY_LABELS: Record<string, Record<number, string>> = {
  "Health Facility": { 1: "1 - Public", 2: "2 - Private" },
  "Non-health Facility": { 1: "1 - Home", 2: "2 - Others (including emergency transport)" },
};

// delivered_at is one timestamptz; the form splits it into a Manila date and time.
const manilaDateTime = (value: unknown): { date: string; time: string } => {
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
// No time entered is stored as 00:00 and shown as blank again when the record is reloaded.
const toDeliveredAt = (date: string, time: string) =>
  date ? `${date}T${time || "00:00"}:00+08:00` : null;

type LoadState = "loading" | "ready" | "notfound" | "error";
type Row = Record<string, any>;

// Reads the first non-null value among several possible column names.
const pick = (o: Row | null | undefined, ...keys: string[]) => {
  for (const k of keys) if (o && o[k] !== null && o[k] !== undefined) return String(o[k]);
  return "";
};
const dateOnly = (v: unknown) => (v ? String(v).slice(0, 10) : "");

const errorMessage = (e: unknown) =>
  e instanceof Error
    ? e.message
    : e && typeof e === "object" && "message" in e
      ? String((e as { message: unknown }).message)
      : "An unexpected database error occurred.";

const visitKey = (r: Row) => `${r.phase}|${r.visit_no}`;
const supplementKey = (r: Row) => `${r.supplement}|${r.visit_no}`;
const labKey = (r: Row) => String(r.test);

const FIELD_LABELS: Partial<Record<keyof typeof EMPTY_FIELDS, string>> = {
  assessment_date: "Date of Assessment",
  last_name: "Last Name",
  first_name: "First Name",
  middle_initial: "Middle Name",
  address: "Complete Address",
  birth_date: "Date of Birth",
  lmp: "LMP (Last Menstrual Period)",
  height_cm: "Height",
  weight_kg: "Weight",
  gravida: "Gravida",
  parity: "Parity",
  prenatal_residency_status: "Prenatal Residency Status",
  iron_regimen: "Iron Regimen",
};

function EditPatientMaternalCareForm() {
  // /maternal/edit/[maternalId]: the slug is the maternal_care_id.
  // useParams() can type a param as string | string[] | undefined, so narrow it to a plain string.
  const params = useParams();
  const rawId = params?.maternalId;
  const maternalId = Array.isArray(rawId) ? (rawId[0] ?? "") : (rawId ?? "");

  const [loadState, setLoadState] = useState<LoadState>("loading");
  const [loadError, setLoadError] = useState("");
  const [active, setActive] = useState(1);
  // Set when a save is blocked: the field to bring into view once its part has opened.
  const [reveal, setReveal] = useState<{ field?: string; part: number; delay: number; id: number } | null>(null);
  useEffect(() => {
    if (!reveal) return;
    const t = window.setTimeout(() => revealField(reveal.field, reveal.part), reveal.delay);
    return () => window.clearTimeout(t);
  }, [reveal]);

  const [form, setForm] = useState(EMPTY_FIELDS);
  const [storedBmi, setStoredBmi] = useState("");
  // Fields that already hold saved data. They are shown but can't be changed (see
  // LockedFieldsProvider); fields that are still blank stay open so they can be filled in.
  const [lockedFields, setLockedFields] = useState<ReadonlySet<string>>(new Set());
  const [saveErrors, setSaveErrors] = useState<string[]>([]);
  const [saveMessage, setSaveMessage] = useState("");
  const [isSaving, setIsSaving] = useState(false);
  const [touched, setTouched] = useState<Record<string, boolean>>({});
  const [notices, setNotices] = useState<Record<string, string>>({});

  // What exists in the database right now, so Save can update, insert or delete the difference.
  const dbRef = useRef({
    careId: "" as string | number,
    visits: new Map<string, Row>(),
    supplements: new Map<string, Row>(),
    labs: new Map<string, Row>(),
  });

  // Today comes from the clock hook, never from new Date() during render.
  const todayISO = useTodayISO() || undefined;

  // Date of Assessment starts as today once the date is known.
  useEffect(() => {
    if (todayISO)
      setForm((prev) => (prev.assessment_date ? prev : { ...prev, assessment_date: todayISO }));
  }, [todayISO]);

  function handleChange(
    e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>,
  ) {
    const { name } = e.target;
    let value = e.target.value;

    const sanitize = SANITIZERS[name];
    if (sanitize) {
      const result = sanitize(value);
      value = result.value;
      setNotices((prev) => ({ ...prev, [name]: result.notice ?? "" }));
    }

    // Dates that record something that already happened can't be in the future.
    // Clamped before the derived values below (EDD, age) are worked out.
    if (PAST_DATE_FIELDS.has(name) && value > getTodayISO()) value = getTodayISO();

    setForm((prev) => {
      const next = { ...prev, [name]: value };
      if (name === "lmp") {
        if (!value) {
          next.edd = "";
        } else {
          // Naegele's rule: estimated due date is 280 days after the LMP.
          // UTC arithmetic avoids timezone/daylight-saving date shifts.
          const [year, month, day] = value.split("-").map(Number);
          const lmpDate = new Date(Date.UTC(year, month - 1, day));
          lmpDate.setUTCDate(lmpDate.getUTCDate() + 280);
          next.edd = `${lmpDate.getUTCFullYear()}-${String(lmpDate.getUTCMonth() + 1).padStart(2, "0")}-${String(lmpDate.getUTCDate()).padStart(2, "0")}`;
        }
      }
      if (name === "birth_date") {
        if (!value) {
          next.age = "";
          next.agegroup = "";
        } else {
          const age = ageOnDate(value, getTodayISO());
          next.age = age >= 0 ? String(age) : "";
          next.agegroup =
            age >= 10 && age <= 14
              ? "A"
              : age >= 15 && age <= 19
                ? "B"
                : age >= 20 && age <= 49
                  ? "C"
                  : "";
        }
      }
      if (name === "height_cm" || name === "weight_kg") {
        const height = Number(next.height_cm);
        const weight = Number(next.weight_kg);
        next.bmi =
          height > 0 && weight > 0
            ? (weight / (height / 100) ** 2).toFixed(1)
            : "";
      }
      return next;
    });
    setSaveErrors([]);
    setSaveMessage("");
  }

  function handleBlur(e: React.FocusEvent<HTMLInputElement>) {
    const { name } = e.target;
    setTouched((prev) => ({ ...prev, [name]: true }));
    setNotices((prev) => ({ ...prev, [name]: "" }));
    if (TRIM_ON_BLUR.has(name)) {
      const trimmed = e.target.value.trim();
      if (trimmed !== e.target.value)
        setForm((prev) => ({ ...prev, [name]: trimmed }));
    }
  }

  function errorFor(name: keyof typeof EMPTY_FIELDS): string {
    if (notices[name]) return notices[name];
    const check = checkField(name, form[name], form);
    if (!check) return "";
    return !check.soft || touched[name] ? (check.short ?? check.message) : "";
  }

  function handleIronRegimenChange(regimen: "ifa" | "mm") {
    setForm((prev) => ({
      ...prev,
      iron_regimen: regimen,
      // Clear the inactive regimen so it cannot be accidentally submitted.
      ...(regimen === "ifa"
        ? {
          mm_visit1_date: "",
          mm_visit2_date: "",
          mm_visit3_date: "",
          mm_visit4_date: "",
          mm_visit5_date: "",
          mm_visit6_date: "",
          mm_visit1_tabs: "",
          mm_visit2_tabs: "",
          mm_visit3_tabs: "",
          mm_visit4_tabs: "",
          mm_visit5_tabs: "",
          mm_visit6_tabs: "",
          mm_completed: "",
          mm_date_completed: "",
        }
        : {
          ifa_visit1_date: "",
          ifa_visit2_date: "",
          ifa_visit3_date: "",
          ifa_visit4_date: "",
          ifa_visit5_date: "",
          ifa_visit6_date: "",
          ifa_visit1_tabs: "",
          ifa_visit2_tabs: "",
          ifa_visit3_tabs: "",
          ifa_visit4_tabs: "",
          ifa_visit5_tabs: "",
          ifa_visit6_tabs: "",
          ifa_completed: "",
          ifa_date_completed: "",
        }),
    }));
    setSaveErrors([]);
    setSaveMessage("");
  }

  const parseLocalDate = (value: string) => {
    if (!value) return null;
    const date = new Date(`${value}T00:00:00`);
    return Number.isNaN(date.getTime()) ? null : date;
  };
  function ageOnDate(birthDate: string, onDate: string) {
    const birth = parseLocalDate(birthDate);
    const on = parseLocalDate(onDate);
    if (!birth || !on) return NaN;
    let years = on.getFullYear() - birth.getFullYear();
    if (
      on.getMonth() < birth.getMonth() ||
      (on.getMonth() === birth.getMonth() && on.getDate() < birth.getDate())
    )
      years--;
    return years;
  }

  const calculatedAge = (() => {
    if (!form.birth_date || !todayISO) return "";
    const age = ageOnDate(form.birth_date, todayISO);
    return Number.isFinite(age) && age >= 0 ? String(age) : "";
  })();

  const calculatedAgeGroup = (() => {
    if (!calculatedAge) return "";
    const age = Number(calculatedAge);
    if (Number.isNaN(age)) return "";
    if (age >= 10 && age <= 14) return "A: 10 - 14";
    if (age >= 15 && age <= 19) return "B: 15 - 19";
    if (age >= 20 && age <= 49) return "C: 20 - 49";
    return "";
  })();
  const calculatedBmi = (() => {
    const height = Number(form.height_cm);
    const weight = Number(form.weight_kg);
    if (!height || !weight || height <= 0 || weight <= 0) return "";
    return (weight / (height / 100) ** 2).toFixed(1);
  })();
  // Height and weight are not stored, only the BMI. Until they are entered, show the saved BMI.
  const displayBmi = calculatedBmi || storedBmi;
  const nutritional_status = (() => {
    const height = Number(form.height_cm);
    const weight = Number(form.weight_kg);
    const bmi =
      height > 0 && weight > 0
        ? weight / (height / 100) ** 2
        : Number(storedBmi) || 0;
    if (!bmi) return "";
    if (bmi < 18.5) return "Low";
    if (bmi >= 23) return "High";
    return "Normal";
  })();
  const calculatedBirthWeight = (() => {
    const raw = String(form.newborn_weight_g ?? "").trim();
    if (!raw) return "C - Unknown";

    const birthweight = Number(raw);
    if (birthweight >= 2500) return "A - Normal";
    if (birthweight < 2500) return "B - Low";
    return "";
  })();

  // Answers the database derives itself are shown here as read-only calculated values
  // instead of radios that were never saved: 8ANC / 4PNC completion comes from the visit
  // count, and "elevated BP" from the readings (systolic >= 140 or diastolic >= 90, the same
  // rule as maternal_visits.high_bp).
  const filledVisitCount = (phase: "prenatal" | "postpartum", count: number) =>
    range(count).filter((i) => String(form[`${phase}_visit${i}_date` as keyof typeof form] ?? "").trim() !== "").length;
  const bpSummary = (phase: "prenatal" | "postpartum", count: number): "" | "yes" | "no" => {
    let anyBp = false;
    let elevated = false;
    for (const i of range(count)) {
      const sys = Number(form[`${phase}_visit${i}_systolic` as keyof typeof form]);
      const dia = Number(form[`${phase}_visit${i}_diastolic` as keyof typeof form]);
      if (sys || dia) anyBp = true;
      if (sys >= 140 || dia >= 90) elevated = true;
    }
    return !anyBp ? "" : elevated ? "yes" : "no";
  };
  const prenatalVisitCount = filledVisitCount("prenatal", 8);
  const postpartumVisitCount = filledVisitCount("postpartum", 4);
  const prenatalCompleted8anc = prenatalVisitCount === 0 ? "" : prenatalVisitCount >= 8 ? "yes" : "no";
  const postpartumCompleted4pnc = postpartumVisitCount === 0 ? "" : postpartumVisitCount >= 4 ? "yes" : "no";
  const prenatalElevatedBp = bpSummary("prenatal", 8);
  const postpartumElevatedBp = bpSummary("postpartum", 4);

  // Multi-select for danger signs (the database keeps a list of codes per visit).
  function renderDangerSigns(
    name: "prenatal_specify_danger_sign" | "postpartum_specify_danger_sign",
    enabled: boolean,
    className: string,
  ) {
    const selected = new Set(String(form[name] ?? "").split(",").filter(Boolean));
    const locked = lockedFields.has(name);
    const toggle = (code: string) => {
      const next = new Set(selected);
      if (next.has(code)) next.delete(code);
      else next.add(code);
      setForm((prev) => ({ ...prev, [name]: [...next].sort().join(",") }));
      setSaveErrors([]);
      setSaveMessage("");
    };
    return (
      <fieldset
        className={`${className} transition-opacity ${enabled ? "" : "pointer-events-none select-none opacity-50"}`}
        disabled={!enabled || locked}
      >
        <legend className="mb-1 text-xs font-medium uppercase">Specify danger signs</legend>
        <div className="flex flex-col gap-1 text-base normal-case">
          {DANGER_SIGN_OPTIONS.map((option) => (
            <label key={option.code} className="flex items-center gap-2">
              <input
                type="checkbox"
                className="h-4 w-4 accent-pink-600"
                checked={selected.has(option.code)}
                onChange={() => toggle(option.code)}
              />
              {option.label}
            </label>
          ))}
        </div>
      </fieldset>
    );
  }

  // Latest prenatal visit entered, and the earliest date a date field may take given the
  // phases before it. Prenatal visits come first, then delivery, then postpartum care.
  const addDaysISO = (iso: string, days: number) => {
    const [y, m, day] = iso.split("-").map(Number);
    return new Date(Date.UTC(y, m - 1, day + days)).toISOString().slice(0, 10);
  };
  const prenatalDatesEntered = range(8)
    .map((n) => String(form[`prenatal_visit${n}_date` as keyof typeof form] ?? ""))
    .filter(Boolean)
    .sort();
  const lastPrenatalVisit = prenatalDatesEntered[prenatalDatesEntered.length - 1] ?? "";

  function dateMin(name: string): string | undefined {
    // Delivery can't be dated before the assessment it is recorded at.
    if (name === "date_of_delivery") return form.assessment_date || undefined;
    // A postpartum visit comes after delivery, and strictly after the last prenatal visit.
    if (/^postpartum_visit\d_date$/.test(name)) {
      const limits = [
        form.date_of_delivery,
        lastPrenatalVisit ? addDaysISO(lastPrenatalVisit, 1) : "",
      ]
        .filter(Boolean)
        .sort();
      return limits[limits.length - 1];
    }
    if (POST_DELIVERY_KEYS.has(name)) return form.date_of_delivery || undefined;
    return undefined;
  }

  // Hard limit for date inputs: once the user leaves one, a value outside its own min / max
  // (or before MIN_DATE) is pulled back to the limit. Done on blur rather than per keystroke
  // so typing a year digit by digit isn't interrupted. Runs through handleChange so derived
  // values (EDD, age) stay in step.
  function clampDateOnBlur(e: React.FocusEvent<HTMLElement>) {
    const t = e.target as HTMLInputElement;
    if (t.type !== "date" || t.readOnly || !t.value) return;
    const min = t.min && t.min > MIN_DATE ? t.min : MIN_DATE;
    let v = t.value;
    if (v < min) v = min;
    else if (t.max && v > t.max) v = t.max;
    if (v !== t.value)
      handleChange({ target: { name: t.name, value: v } } as React.ChangeEvent<HTMLInputElement>);
  }

  function getMissingFields() {
    // Patient details are read-only on this page, so only the record itself is checked.
    const required: (keyof typeof EMPTY_FIELDS)[] = [
      // Client information that is stored on the record and can be edited. (Patient details
      // are read-only here; height and weight are not stored, see the BMI check below.)
      "assessment_date",
      "lmp",
      "gravida",
      "parity",
      "prenatal_residency_status",
      "iron_regimen",
      "prenatal_residency_status",
      "iron_regimen",
    ];
    // Height and weight are not stored, only the BMI. They are only needed if no BMI is saved.
    if (!displayBmi) required.push("height_cm", "weight_kg");
    return required.filter((key) => form[key].trim() === "");
  }

  // Blocking problems: the required Client Information fields, plus values that are
  // present but invalid (out of range, impossible dates, wrong order). Missing or
  // incomplete data outside Client Information never blocks a save; it is reported
  // by collectWarnings() instead. Each issue carries the part it belongs to, so Save
  // can jump straight to the first part with a problem.
  function collectIssueLists() {
    const issues: Issue[] = getMissingFields().map((key) => ({
      part: partOf(key),
      message: `${FIELD_LABELS[key] ?? key} is required.`,
      field: key,
    }));
    // `keys` are the fields behind a problem. If every one of them is already saved (and so
    // locked), the user can't fix it on this page, so it is reported as a warning instead of
    // blocking the save. A problem involving any still-open field blocks as usual.
    const legacy: Issue[] = [];
    const add = (part: number, message: string, ...keys: string[]) =>
      (keys.length > 0 && keys.every((k) => lockedFields.has(k)) ? legacy : issues).push({
        part,
        message,
        // Point at a field the user can still change.
        field: keys.find((k) => !lockedFields.has(k)) ?? keys[0],
      });

    // Before the clock has been read (first render) nothing counts as "in the future".
    const today = parseLocalDate(todayISO ?? "") ?? new Date(8.64e15);
    // Date of birth belongs to the patient record and is read-only here.
    const lmpDate = parseLocalDate(form.lmp);
    const eddDate = parseLocalDate(form.edd);
    if (lmpDate && lmpDate > today) add(1, "LMP cannot be in the future.", "lmp");
    if (form.lmp && !lmpDate) add(1, "LMP must be a valid date.", "lmp");
    if (form.edd && !eddDate) add(1, "EDD must be a valid date.", "edd");
    if (lmpDate && eddDate && eddDate <= lmpDate)
      add(1, "EDD must be later than LMP.", "lmp", "edd");
    if (lmpDate && eddDate) {
      const expectedEdd = new Date(lmpDate);
      expectedEdd.setDate(expectedEdd.getDate() + 280);
      const expectedEddValue = `${expectedEdd.getFullYear()}-${String(expectedEdd.getMonth() + 1).padStart(2, "0")}-${String(expectedEdd.getDate()).padStart(2, "0")}`;
      if (expectedEddValue !== form.edd)
        add(1, "EDD should be 280 days after LMP. Update LMP to recalculate EDD.", "lmp", "edd");
    }

    const wholeNumber = (value: string) => /^\d+$/.test(value);
    for (const [key, label, min] of [
      ["gravida", "Gravida", 1],
      ["parity", "Parity", 0],
    ] as const) {
      const value = form[key];
      if (!value) continue;
      if (!wholeNumber(value) || Number(value) < min)
        add(1, `${label} must be a whole number of ${min} or more.`, key);
      else if (Number(value) > 20)
        add(1, `${label} cannot be greater than 20.`, key);
    }
    if (
      form.gravida &&
      form.parity &&
      Number(form.parity) > Number(form.gravida)
    )
      add(1, "Parity cannot be greater than gravida.", "gravida", "parity");
    for (const name of CHECKED_FIELDS) {
      const check = checkField(name, form[name], form);
      if (check) add(1, check.message, name);
    }

    // birth_date and lmp have their own messages above.
    Object.entries(form)
      .filter(
        ([key, value]) =>
          PAST_DATE_FIELDS.has(key) &&
          key !== "birth_date" &&
          key !== "lmp" &&
          value,
      )
      .forEach(([key, value]) => {
        const d = parseLocalDate(String(value));
        if (!d)
          add(partOf(key), `${key.replaceAll("_", " ")} must be a valid date.`, key);
        else if (d > today)
          add(partOf(key), `${key.replaceAll("_", " ")} cannot be in the future.`, key);
      });

    // A BP reading that is entered has to be a plausible one.
    const checkBpRange = (
      sysKey: keyof typeof form,
      diaKey: keyof typeof form,
      label: string,
      part: number,
    ) => {
      for (const [v, n, min, max] of [
        [String(form[sysKey] ?? ""), "systolic", 50, 300],
        [String(form[diaKey] ?? ""), "diastolic", 30, 200],
      ] as const) {
        if (v && (!wholeNumber(v) || Number(v) < min || Number(v) > max))
          add(
            part,
            `${label}: ${n} must be a whole number from ${min} to ${max}.`,
            String(n === "systolic" ? sysKey : diaKey),
          );
      }
      const sysValue = Number(form[sysKey]);
      const diaValue = Number(form[diaKey]);
      if (form[sysKey] && form[diaKey] && diaValue >= sysValue)
        add(part, `${label}: diastolic must be lower than systolic.`, String(sysKey), String(diaKey));
    };
    for (let i = 1; i <= 8; i++)
      checkBpRange(
        `prenatal_visit${i}_systolic` as keyof typeof form,
        `prenatal_visit${i}_diastolic` as keyof typeof form,
        `Prenatal visit ${i}`,
        2,
      );
    for (let i = 1; i <= 4; i++)
      checkBpRange(
        `postpartum_visit${i}_systolic` as keyof typeof form,
        `postpartum_visit${i}_diastolic` as keyof typeof form,
        `Postpartum visit ${i}`,
        6,
      );

    // Visit dates must be entered in chronological order when multiple visits are recorded.
    const checkChronological = (keys: string[], label: string, part: number) => {
      const entered = keys
        .map((key) => ({
          key,
          date: parseLocalDate(String(form[key as keyof typeof form] ?? "")),
        }))
        .filter((item): item is { key: string; date: Date } => !!item.date);
      for (let i = 1; i < entered.length; i++) {
        if (entered[i].date < entered[i - 1].date) {
          add(
            part,
            `${label} dates must be in chronological order (${entered[i - 1].key.replaceAll("_", " ")} before ${entered[i].key.replaceAll("_", " ")}).`,
            entered[i].key,
            entered[i - 1].key,
          );
        }
      }
    };
    checkChronological(
      range(8).map((n) => `prenatal_visit${n}_date`),
      "Prenatal visit",
      2,
    );
    checkChronological(
      range(4).map((n) => `postpartum_visit${n}_date`),
      "Postpartum visit",
      6,
    );
    checkChronological(range(5).map((n) => `td${n}_date`), "TD vaccine", 2);

    // Supplement tablet counts: validated when entered, with no clinical target quantity.
    const ironQuantityKeys =
      form.iron_regimen === "ifa" || form.iron_regimen === "mm"
        ? range(6).map((n) => `${form.iron_regimen}_visit${n}_tabs`)
        : [];
    const quantityKeys = [
      ...ironQuantityKeys,
      ...CALCIUM_VISITS.map((n) => `calcium_visit${n}_tabs`),
      ...range(3).map((n) => `postpartum_ifa_visit${n}_tabs`),
    ];
    for (const key of quantityKeys) {
      const value = String(form[key as keyof typeof form] ?? "");
      if (value && (!wholeNumber(value) || Number(value) <= 0))
        add(
          partOf(key),
          `${key.replaceAll("_", " ")} must be a positive whole number.`,
          key,
        );
    }

    // Delivery values, when entered.
    if (
      form.newborn_weight_g &&
      (!/^\d+$/.test(form.newborn_weight_g) ||
        Number(form.newborn_weight_g) < 100 ||
        Number(form.newborn_weight_g) > 8000)
    )
      add(5, "Birth weight must be a whole number from 100 to 8,000 grams.", "newborn_weight_g");

    // The database ties these together: delivered_at <-> delivery_outcome, and exactly one
    // of facility_type / delivery_place once a delivery is recorded.
    const anyDeliveryDetail = [
      form.delivery_outcome, form.delivery_type, form.date_of_delivery, form.time_of_delivery,
      form.newborn_sex, form.newborn_weight_g, form.place_of_delivery, form.facility_type,
      form.birth_attendant,
    ].some((v) => String(v ?? "").trim() !== "");
    if (anyDeliveryDetail) {
      if (!form.date_of_delivery)
        add(5, "Delivery: date of delivery is required once any delivery detail is entered.", "date_of_delivery");
      if (!form.delivery_outcome)
        add(5, "Delivery: outcome is required once any delivery detail is entered.", "delivery_outcome");
      if (!form.place_of_delivery)
        add(5, "Delivery: place of delivery is required once any delivery detail is entered.", "place_of_delivery");
      else if (!form.facility_type)
        add(5, "Delivery: choose the facility type.", "facility_type");
    }

    // Non-nullable database columns. A row is only saved when its date (and, for labs,
    // the test) is known, and a BP reading needs both numbers, so anything entered
    // without them would be dropped or rejected. These therefore block the save.
    const val = (key: string) => String(form[key as keyof typeof form] ?? "").trim();

    // maternal_visits.visit_date and bp_readings.systolic / diastolic
    for (const [phase, count, part, label] of [
      ["prenatal", 8, 2, "Prenatal"],
      ["postpartum", 4, 6, "Postpartum"],
    ] as const) {
      for (const i of range(count)) {
        const sys = val(`${phase}_visit${i}_systolic`);
        const dia = val(`${phase}_visit${i}_diastolic`);
        if ((sys || dia) && !val(`${phase}_visit${i}_date`))
          add(part, `${label} visit ${i}: visit date is required when blood pressure is entered.`, `${phase}_visit${i}_date`);
        if (!!sys !== !!dia)
          add(part, `${label} visit ${i}: enter both systolic and diastolic blood pressure.`, sys ? `${phase}_visit${i}_diastolic` : `${phase}_visit${i}_systolic`);
      }
      // Elevated BP, danger signs and referral are stored on the first visit row.
      const anyVisit = range(count).some((i) => val(`${phase}_visit${i}_date`));
      if (
        !anyVisit &&
        (val(`${phase}_with_elevated_bp`) === "yes" ||
          val(`${phase}_with_danger_signs`) === "yes" ||
          val(`${phase}_high_bp_referred`) === "yes")
      )
        add(part, `${label}: enter at least one visit date to save the BP, danger-sign and referral details.`, `${phase}_visit1_date`);
    }

    // maternal_supplements.date_given
    const tabsNeedDate: [string, string, string][] = [
      ...(form.iron_regimen === "ifa" || form.iron_regimen === "mm"
        ? range(6).map((n): [string, string, string] => [
          `${form.iron_regimen}_visit${n}_tabs`,
          `${form.iron_regimen}_visit${n}_date`,
          `${form.iron_regimen.toUpperCase()} visit ${n}`,
        ])
        : []),
      ...CALCIUM_VISITS.map((n): [string, string, string] => [
        `calcium_visit${n}_tabs`,
        `calcium_visit${n}_date`,
        `Calcium visit ${n}`,
      ]),
      ...range(3).map((n): [string, string, string] => [
        `postpartum_ifa_visit${n}_tabs`,
        `postpartum_ifa_visit${n}_date`,
        `Postpartum IFA visit ${n}`,
      ]),
    ];
    for (const [tabsKey, dateKey, label] of tabsNeedDate)
      if (val(tabsKey) && !val(dateKey))
        add(partOf(tabsKey), `${label}: date given is required when tablets are entered.`, dateKey);
    if (form.deworming_tablet_2nd_trimester === "yes" && !val("deworming_date_given"))
      add(3, "Deworming: date given is required when Yes is selected.", "deworming_date_given");

    // prenatal_labs.test + date_screened
    for (const [dateKey, resultKey, label] of [
      ["cbc_date_screened", "cbc_result", "CBC / Hgb & Hct"],
      ["gestational_diabetes_date_screened", "gestational_diabetes_result", "Gestational diabetes"],
      ["hepatitis_b_date_screened", "hepatitis_b_result", "Hepatitis B"],
      ["hiv_date_screened", "hiv_result", "HIV"],
      ["syphilis_date_screened", "syphilis_result", "Syphilis"],
    ] as const)
      if (val(resultKey) && !val(dateKey))
        add(4, `${label}: screening date is required when a result is entered.`, dateKey);
    // The confirmatory test and treatment are columns on the syphilis row.
    if (
      !val("syphilis_date_screened") &&
      (val("syphilis_confirmatory_date") ||
        val("syphilis_confirmatory_result") ||
        val("benzathine_penicillin_given"))
    )
      add(4, "Syphilis: enter the initial screening date before the confirmatory test or treatment.", "syphilis_date_screened");

    // Date order across phases: prenatal visits, then delivery, then postpartum care.
    // A postpartum date can't repeat or precede a prenatal one.
    const deliveryOn = parseLocalDate(form.date_of_delivery);
    const assessedOn = parseLocalDate(form.assessment_date);
    const lastPrenatalOn = lastPrenatalVisit ? parseLocalDate(lastPrenatalVisit) : null;
    const enteredPrenatalKeys = range(8)
      .map((n) => `prenatal_visit${n}_date`)
      .filter((k) => val(k));
    if (deliveryOn && assessedOn && deliveryOn < assessedOn)
      add(5, "Date of delivery cannot be earlier than the date of assessment.", "date_of_delivery", "assessment_date");
    if (deliveryOn && lastPrenatalOn && lastPrenatalOn > deliveryOn)
      add(2, "Prenatal visit dates cannot be later than the date of delivery.", "date_of_delivery", ...enteredPrenatalKeys);
    range(4).forEach((n) => {
      const visitOn = parseLocalDate(val(`postpartum_visit${n}_date`));
      if (!visitOn) return;
      if (lastPrenatalOn && visitOn <= lastPrenatalOn)
        add(6, `Postpartum visit ${n} must be later than the last prenatal visit (${lastPrenatalVisit}).`, `postpartum_visit${n}_date`, ...enteredPrenatalKeys);
      if (deliveryOn && visitOn < deliveryOn)
        add(6, `Postpartum visit ${n} cannot be before the date of delivery.`, `postpartum_visit${n}_date`, "date_of_delivery");
    });
    for (const [key, label] of POST_DELIVERY_DATES) {
      const on = parseLocalDate(val(key));
      if (on && deliveryOn && on < deliveryOn)
        add(6, `${label}: date cannot be before the date of delivery.`, key, "date_of_delivery");
    }

    return { issues, legacy };
  }

  const collectIssues = () => collectIssueLists().issues;

  // Non-blocking: missing or incomplete data outside Client Information. Listed in the
  // sidebar under the required fields, and never stops a save.
  function collectWarnings() {
    const warnings: Issue[] = [];
    const warn = (part: number, message: string) =>
      warnings.push({ part, message });

    // 8 ANC: a visit counts as done once its date is entered.
    const missingVisits = range(8).filter(
      (n) => !form[`prenatal_visit${n}_date` as keyof typeof form],
    );
    if (missingVisits.length > 0)
      warn(
        2,
        `8 ANC incomplete: ${missingVisits.map((n) => `Visit ${n}`).join(", ")}`,
      );

    const conditionalDate = (
      answer: string,
      date: string,
      label: string,
      part: number,
    ) => {
      if (answer === "yes" && !date)
        warn(part, `${label}: provide the date when Yes is selected.`);
    };
    const isTransfer = isTransferStatus;
    conditionalDate(form.prenatal_high_bp_referred, form.prenatal_date_referred, "Prenatal high-BP referral", 2);
    conditionalDate(
      isTransfer(form.prenatal_residency_status) ? "yes" : "no",
      form.prenatal_residency_date,
      "Prenatal transfer",
      2,
    );
    conditionalDate(
      form.postpartum_high_bp_referred,
      form.postpartum_date_referred,
      "Postpartum high-BP referral",
      6,
    );
    conditionalDate(
      isTransfer(form.postpartum_residency_status) ? "yes" : "no",
      form.postpartum_residency_date,
      "Postpartum transfer",
      6,
    );
    if (form.iron_regimen === "ifa")
      conditionalDate(form.ifa_completed, form.ifa_date_completed, "IFA completion", 3);
    if (form.iron_regimen === "mm")
      conditionalDate(form.mm_completed, form.mm_date_completed, "MM completion", 3);
    conditionalDate(form.calcium_completed, form.calcium_date_completed, "Calcium completion", 3);
    conditionalDate(
      form.postpartum_ifa_completed,
      form.postpartum_ifa_date_completed,
      "Postpartum IFA completion",
      6,
    );
    conditionalDate(
      form.vitamin_a_completed,
      form.vitamin_a_date_completed,
      "Vitamin A completion",
      6,
    );
    if (form.prenatal_with_danger_signs === "yes" && !form.prenatal_specify_danger_sign)
      warn(2, "Select at least one prenatal danger sign.");
    if (form.postpartum_with_danger_signs === "yes" && !form.postpartum_specify_danger_sign)
      warn(6, "Select at least one postpartum danger sign.");

    // A screening result and its screening date are a pair.
    const labPairs = [
      ["cbc_date_screened", "cbc_result", "CBC / Hgb & Hct"],
      ["gestational_diabetes_date_screened", "gestational_diabetes_result", "Gestational diabetes"],
      ["hepatitis_b_date_screened", "hepatitis_b_result", "Hepatitis B"],
      ["hiv_date_screened", "hiv_result", "HIV"],
      ["syphilis_date_screened", "syphilis_result", "Syphilis"],
      ["syphilis_confirmatory_date", "syphilis_confirmatory_result", "Syphilis confirmatory test"],
    ] as const;
    for (const [dateKey, resultKey, label] of labPairs) {
      // A result without a date blocks the save (see collectIssues); the reverse is only a warning.
      if (form[dateKey] && !form[resultKey])
        warn(4, `${label}: screening date entered but no result.`);
    }
    if (form.benzathine_penicillin_given === "yes" && !form.syphilis_result)
      warn(4, "Record the syphilis screening result before recording treatment.");

    // Delivery is optional while the client is still pregnant. Once any delivery
    // detail is entered, flag the ones still blank.
    const deliveryDetails: [string, string][] = [
      [form.delivery_outcome, "Delivery outcome"],
      [form.delivery_type, "Delivery type"],
      [form.date_of_delivery, "Date of delivery"],
      [form.time_of_delivery, "Time of delivery"],
      [form.newborn_sex, "Newborn sex"],
      [form.newborn_weight_g, "Birth weight"],
      [form.place_of_delivery, "Place of delivery"],
      [form.facility_type, "Facility type"],
      [form.birth_attendant, "Birth attendant"],
    ];
    if (deliveryDetails.some(([value]) => value))
      deliveryDetails.forEach(([value, label]) => {
        // Outcome, date and place are blocking issues (see collectIssueLists), not warnings.
        const blocking = ["Delivery outcome", "Date of delivery", "Place of delivery", "Facility type"];
        if (!value && !blocking.includes(label)) warn(5, `Delivery incomplete: ${label} not entered.`);
      });
    if (form.birth_attendant === "O" && !form.other_birth_attendant.trim())
      warn(5, "Specify the other birth attendant.");

    const deliveryDate = parseLocalDate(form.date_of_delivery);

    // Age outside the Target Client List age groups (A: 10-14, B: 15-19, C: 20-49).
    if (calculatedAge && Number(calculatedAge) > 49)
      warn(1, `Age ${calculatedAge} is outside the 10-49 age groups of the Target Client List.`);

    // Dates that can't be right relative to the LMP / delivery date.
    const lmpForOrder = parseLocalDate(form.lmp);
    if (lmpForOrder) {
      range(8).forEach((n) => {
        const visit = parseLocalDate(form[`prenatal_visit${n}_date` as keyof typeof form]);
        if (visit && visit < lmpForOrder)
          warn(2, `Prenatal visit ${n} is dated before the LMP.`);
      });
      if (deliveryDate && deliveryDate <= lmpForOrder)
        warn(5, "Date of delivery is not after the LMP.");
    }
    // Saved data that breaks a rule can't be changed here (it is locked), so it is shown as a warning.
    for (const item of collectIssueLists().legacy)
      warnings.push({ part: item.part, message: `Saved data: ${item.message}` });
    return warnings.sort((a, b) => a.part - b.part);
  }

  const issues = collectIssues();
  const warnings = collectWarnings();

  // Gate for Save: reveals inline errors and jumps to the first part with a problem.
  // Warnings never block.
  function validateForm() {
    const found = collectIssues();
    if (found.length === 0) return true;
    setTouched((prev) => ({
      ...prev,
      ...Object.fromEntries(CHECKED_FIELDS.map((n) => [n, true])),
    }));
    // Go to the first problem in the list. A closed part needs a moment to finish opening
    // (the others collapse as it grows) before the scroll lands in the right place.
    const first = found[0];
    setActive(first.part);
    setReveal((prev) => ({
      field: first.field,
      part: first.part,
      delay: first.part === active ? 0 : 280,
      id: (prev?.id ?? 0) + 1,
    }));
    return false;
  }


  // Reads every table that makes up the record, keyed the same way Save writes them.
  async function readChildRows(careId: string | number) {
    const [visitRes, suppRes, labRes] = await Promise.all([
      supabase.from("maternal_visits").select("*").eq("maternal_care_id", careId).order("visit_no", { ascending: true }),
      supabase.from("maternal_supplements").select("*").eq("maternal_care_id", careId),
      supabase.from("prenatal_labs").select("*").eq("maternal_care_id", careId),
    ]);
    for (const res of [visitRes, suppRes, labRes]) if (res.error) throw res.error;
    return {
      visits: (visitRes.data ?? []) as Row[],
      supplements: (suppRes.data ?? []) as Row[],
      labs: (labRes.data ?? []) as Row[],
    };
  }

  const toMap = (rows: Row[], keyOf: (r: Row) => string) =>
    new Map(rows.map((r) => [keyOf(r), r] as [string, Row]));

  // Fills the form (and remembers what is in the database) from the maternal_care row,
  // its patient, visits, supplements and lab screenings.
  // `silent` re-reads the record without the loading screen (used after a save, so the values
  // that were just saved become locked like the rest).
  async function loadAll(silent = false) {
    if (!silent) {
      setLoadState("loading");
      setLoadError("");
    }
    try {
      const { data: careRows, error: careErr } = await supabase
        .from("maternal_care")
        .select("*")
        .eq("maternal_care_id", maternalId)
        .limit(1);
      if (careErr) throw careErr;
      if (!careRows || careRows.length === 0) {
        setLoadState("notfound");
        return;
      }
      const r = careRows[0] as Row;

      const [patientRes, child] = await Promise.all([
        supabase.rpc("get_patient", { p_patient_id: r.patient_id }),
        readChildRows(r.maternal_care_id),
      ]);
      if (patientRes.error) throw patientRes.error;
      const patientData = patientRes.data as any;
      const p: Row | null = Array.isArray(patientData) ? (patientData[0] ?? null) : (patientData ?? null);

      const next: Record<string, string> = {
        ...EMPTY_FIELDS,
        // Client information (patient details come from get_patient)
        assessment_date: dateOnly(r.date_registered),
        last_name: pick(p, "last_name", "lastname"),
        first_name: pick(p, "first_name", "firstname"),
        middle_initial: pick(p, "middle_name", "middlename"),
        address: pick(p, "address"),
        birth_date: dateOnly(pick(p, "birth_date", "birthdate", "date_of_birth")),
        sex: pick(p, "sex"),
        lmp: dateOnly(r.lmp),
        edd: dateOnly(r.edd),
        gravida: pick(r, "gravida"),
        parity: pick(r, "parity"),
        prenatal_residency_status: pick(r, "prenatal_residency"),
        prenatal_residency_date: dateOnly(r.prenatal_transfer_date),
        postpartum_residency_status: pick(r, "postpartum_residency"),
        postpartum_residency_date: dateOnly(r.postpartum_transfer_date),
        prenatal_remarks: pick(r, "remarks"),
        delivery_remarks: pick(r, "delivery_remarks"),
        lab_remarks: pick(r, "lab_remark"),
        postpartum_remarks: pick(r, "postpartum_remark"),
        iron_regimen: pick(r, "iron_regimen"),
      };
      // Delivery (intrapartum). The codes are used as the form values directly.
      if (r.delivered_at) {
        const at = manilaDateTime(r.delivered_at);
        next.date_of_delivery = at.date;
        next.time_of_delivery = at.time === "00:00" ? "" : at.time;
      }
      next.delivery_outcome = pick(r, "delivery_outcome");
      next.delivery_type = pick(r, "delivery_type");
      next.newborn_sex = pick(r, "baby_sex").trim();
      next.newborn_weight_g = pick(r, "birth_weight_g");
      next.birth_attendant = pick(r, "birth_attendant");
      next.other_birth_attendant = pick(r, "birth_attendant_other");
      if (r.facility_type !== null && r.facility_type !== undefined) {
        next.place_of_delivery = "Health Facility";
        next.facility_type = FACILITY_LABELS["Health Facility"][Number(r.facility_type)] ?? "";
      } else if (r.delivery_place !== null && r.delivery_place !== undefined) {
        next.place_of_delivery = "Non-health Facility";
        next.facility_type = FACILITY_LABELS["Non-health Facility"][Number(r.delivery_place)] ?? "";
      }
      const completed = (flag: string, dateKey: string, column: string) => {
        if (r[column]) {
          next[flag] = "yes";
          next[dateKey] = dateOnly(r[column]);
        }
      };
      completed("ifa_completed", "ifa_date_completed", "iron_completed_on");
      completed("mm_completed", "mm_date_completed", "mm_completed_on");
      completed("calcium_completed", "calcium_date_completed", "calcium_completed_on");
      completed("vitamin_a_completed", "vitamin_a_date_completed", "vitamin_a_completed_on");
      completed("postpartum_ifa_completed", "postpartum_ifa_date_completed", "pnc_ifa_completed_on");
      setStoredBmi(pick(r, "bmi"));

      // Visits: one row per phase + visit number. The danger-sign / referral answers are
      // stored on the first visit row, so a referral date on any row restores "Referred".
      // Danger signs are collected across the visits of a phase (the form asks once per phase).
      const dangerByPhase: Record<string, Set<string>> = { prenatal: new Set(), postpartum: new Set() };
      for (const v of child.visits) {
        const phase = String(v.phase);
        const n = Number(v.visit_no);
        next[`${phase}_visit${n}_date`] = dateOnly(v.visit_date);
        next[`${phase}_visit${n}_systolic`] = pick(v, "bp_systolic");
        next[`${phase}_visit${n}_diastolic`] = pick(v, "bp_diastolic");
        if (v.referred_on) {
          next[`${phase}_high_bp_referred`] = "yes";
          // Several visits can carry a referral; show the latest date.
          const referredOn = dateOnly(v.referred_on);
          if (referredOn > (next[`${phase}_date_referred`] ?? "")) next[`${phase}_date_referred`] = referredOn;
        }
        for (const code of (v.danger_signs ?? []) as string[]) dangerByPhase[phase]?.add(code);
      }
      for (const phase of ["prenatal", "postpartum"]) {
        const codes = [...dangerByPhase[phase]].sort();
        if (codes.length > 0) {
          next[`${phase}_with_danger_signs`] = "yes";
          next[`${phase}_specify_danger_sign`] = codes.join(",");
        }
      }

      // Supplements
      const regimen = next.iron_regimen;
      for (const s of child.supplements) {
        const n = Number(s.visit_no);
        const date = dateOnly(s.date_given);
        const tabs = pick(s, "tablets");
        switch (s.supplement) {
          case "td":
            next[`td${n}_date`] = date;
            break;
          case "deworming":
            next.deworming_tablet_2nd_trimester = "yes";
            next.deworming_date_given = date;
            break;
          case "iron":
            if (regimen === "ifa" || regimen === "mm") {
              next[`${regimen}_visit${n}_date`] = date;
              next[`${regimen}_visit${n}_tabs`] = tabs;
            }
            break;
          case "calcium":
            next[`calcium_visit${n}_date`] = date;
            next[`calcium_visit${n}_tabs`] = tabs;
            break;
          case "pnc_ifa":
            next[`postpartum_ifa_visit${n}_date`] = date;
            next[`postpartum_ifa_visit${n}_tabs`] = tabs;
            break;
        }
      }

      // Laboratory screenings
      const triState = (v: unknown, yes: string, no: string) =>
        v === true ? yes : v === false ? no : "";
      const labFields: Record<string, [string, string, string, string]> = {
        cbc: ["cbc", "with anemia", "without anemia", ""],
        gdm: ["gestational_diabetes", "positive", "negative", ""],
        hepb: ["hepatitis_b", "reactive", "non-reactive", ""],
        hiv: ["hiv", "reactive", "non-reactive", ""],
        syphilis: ["syphilis", "reactive", "non-reactive", ""],
      };
      for (const lab of child.labs) {
        const cfg = labFields[String(lab.test)];
        if (!cfg) continue;
        const [prefix, yes, no] = cfg;
        next[`${prefix}_date_screened`] = dateOnly(lab.date_screened);
        next[`${prefix}_result`] = triState(lab.is_positive, yes, no);
        if (lab.test === "syphilis") {
          next.syphilis_confirmatory_date = dateOnly(lab.confirmatory_date);
          next.syphilis_confirmatory_result = triState(lab.confirmatory_positive, "positive", "negative");
          next.benzathine_penicillin_given = triState(lab.treated_benzathine, "yes", "no");
        }
      }

      setForm(next as typeof EMPTY_FIELDS);
      setLockedFields(
        new Set(
          Object.entries(next)
            .filter(([, value]) => String(value).trim() !== "")
            .map(([key]) => key),
        ),
      );
      dbRef.current = {
        careId: r.maternal_care_id,
        visits: toMap(child.visits, visitKey),
        supplements: toMap(child.supplements, supplementKey),
        labs: toMap(child.labs, labKey),
      };

      setTouched({});
      setNotices({});
      if (!silent) {
        setSaveErrors([]);
        setSaveMessage("");
      }
      setLoadState("ready");
    } catch (error) {
      console.error("Loading Maternal Care record failed:", error);
      if (silent) {
        // The save went through; only the refresh failed. Keep the form as it is.
        setSaveErrors([`Saved, but the record could not be reloaded: ${errorMessage(error)}`]);
      } else {
        setLoadError(errorMessage(error));
        setLoadState("error");
      }
    }
  }

  useEffect(() => {
    if (maternalId) loadAll();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [maternalId]);

  // Makes a child table match `desired`: rows no longer wanted are deleted first (so a changed
  // key never collides with the row it replaces), new rows are inserted, and rows whose values
  // changed are updated. Rows are matched on keyCols.
  async function syncRows(
    table: string,
    keyCols: string[],
    existing: Map<string, Row>,
    desired: Map<string, Row>,
  ) {
    const where = (builder: any, row: Row) =>
      keyCols.reduce((q: any, c) => q.eq(c, row[c]), builder);

    for (const [key, stored] of existing) {
      if (desired.has(key)) continue;
      const { error } = await where(supabase.from(table).delete(), stored);
      if (error) throw error;
    }
    for (const [key, row] of desired) {
      const stored = existing.get(key);
      if (!stored) {
        const { error } = await supabase.from(table).insert(row);
        if (error) throw error;
        continue;
      }
      const fields = Object.fromEntries(Object.entries(row).filter(([k]) => !keyCols.includes(k)));
      const changed = Object.entries(fields).some(
        ([k, v]) => String(v ?? "") !== String(stored[k] ?? ""),
      );
      if (!changed) continue;
      const { error } = await where(supabase.from(table).update(fields), stored);
      if (error) throw error;
    }
  }

  // Saves the changes. The form is not cleared afterwards.
  async function submitFieldData() {
    const careId = dbRef.current.careId;
    const orNull = (value: string | undefined) =>
      value === "" || value == null ? null : value;
    const asNumberOrNull = (value: string | undefined) =>
      value ? Number(value) : null;
    const fieldValue = (key: string) => String(form[key as keyof typeof form] ?? "");
    const ironRegimen = form.iron_regimen || null;
    const bmi = calculatedBmi || storedBmi;

    // Delivery: the code values are written as they are; the place decides the column.
    const deliveredAt = toDeliveredAt(form.date_of_delivery, form.time_of_delivery);
    const placeCode = form.facility_type ? parseInt(form.facility_type, 10) : null; // "1 - Public" -> 1
    const isHealthFacility = form.place_of_delivery === "Health Facility";
    const deliveryColumns = {
      delivered_at: deliveredAt,
      delivery_outcome: orNull(form.delivery_outcome),
      delivery_type: orNull(form.delivery_type),
      baby_sex: orNull(form.newborn_sex),
      birth_weight_g: asNumberOrNull(form.newborn_weight_g),
      facility_type: deliveredAt && isHealthFacility ? placeCode : null,
      delivery_place: deliveredAt && form.place_of_delivery && !isHealthFacility ? placeCode : null,
      birth_attendant: orNull(form.birth_attendant),
      birth_attendant_other:
        form.birth_attendant === "O" ? orNull(form.other_birth_attendant.trim()) : null,
    };

    // 1. maternal_care (patient details are read-only here, so they are not touched).
    const { error: careErr } = await supabase
      .from("maternal_care")
      .update({
        lmp: orNull(form.lmp),
        edd: orNull(form.edd),
        gravida: asNumberOrNull(form.gravida),
        parity: asNumberOrNull(form.parity),
        bmi: bmi ? Number(bmi) : null,
        prenatal_residency: form.prenatal_residency_status,
        prenatal_transfer_date: isTransferStatus(form.prenatal_residency_status)
          ? orNull(form.prenatal_residency_date)
          : null,
        postpartum_residency: form.postpartum_residency_status,
        postpartum_transfer_date: isTransferStatus(form.postpartum_residency_status)
          ? orNull(form.postpartum_residency_date)
          : null,
        remarks: form.prenatal_remarks,
        delivery_remarks: form.delivery_remarks,
        lab_remark: form.lab_remarks,
        postpartum_remark: form.postpartum_remarks,
        iron_regimen: form.iron_regimen,
        iron_completed_on: form.ifa_completed === "yes" ? orNull(form.ifa_date_completed) : null,
        calcium_completed_on: form.calcium_completed === "yes" ? orNull(form.calcium_date_completed) : null,
        mm_completed_on: form.mm_completed === "yes" ? orNull(form.mm_date_completed) : null,
        vitamin_a_completed_on: form.vitamin_a_completed === "yes" ? orNull(form.vitamin_a_date_completed) : null,
        pnc_ifa_completed_on:
          form.postpartum_ifa_completed === "yes" ? orNull(form.postpartum_ifa_date_completed) : null,
        ...deliveryColumns,
      })
      .eq("maternal_care_id", careId);
    if (careErr) throw careErr;

    // 2. maternal_visits: each entered prenatal / postpartum visit is its own row.
    const visitRows = new Map<string, Row>();
    const buildVisitRows = (phase: "prenatal" | "postpartum", count: number) => {
      const entered = range(count).filter((i) => fieldValue(`${phase}_visit${i}_date`));
      const first = entered[0];
      // Referral and danger signs are asked once per phase, but stored per visit. Existing
      // visit rows keep whatever they already hold: those two columns (and remarks) are only
      // ever written for a phase that has nothing stored yet, and only on its first visit.
      // This way saving never moves or wipes a referral / danger sign recorded on another visit.
      const storedInPhase = [...dbRef.current.visits.values()].filter((v) => v.phase === phase);
      const hasStoredReferral = storedInPhase.some((v) => v.referred_on);
      const hasStoredDanger = storedInPhase.some((v) => Array.isArray(v.danger_signs) && v.danger_signs.length > 0);
      const referredYes = fieldValue(`${phase}_high_bp_referred`) === "yes";
      const dangerCodes =
        fieldValue(`${phase}_with_danger_signs`) === "yes"
          ? fieldValue(`${phase}_specify_danger_sign`)
              .split(",")
              .filter((code) => DANGER_SIGN_OPTIONS.some((o) => o.code === code))
          : [];
      for (const i of entered) {
        const row: Row = {
          maternal_care_id: careId,
          phase,
          visit_no: i,
          visit_date: fieldValue(`${phase}_visit${i}_date`),
          bp_systolic: asNumberOrNull(fieldValue(`${phase}_visit${i}_systolic`)),
          bp_diastolic: asNumberOrNull(fieldValue(`${phase}_visit${i}_diastolic`)),
        };
        if (i === first) {
          if (!hasStoredReferral && referredYes) row.referred_on = orNull(fieldValue(`${phase}_date_referred`));
          if (!hasStoredDanger && dangerCodes.length > 0) row.danger_signs = dangerCodes;
        }
        visitRows.set(visitKey(row), row);
      }
    };
    buildVisitRows("prenatal", 8);
    buildVisitRows("postpartum", 4);
    await syncRows("maternal_visits", ["maternal_care_id", "phase", "visit_no"], dbRef.current.visits, visitRows);

    // 3. maternal_supplements
    const supplementRows = new Map<string, Row>();
    const addSupplement = (supplement: string, visitNo: number, date: string, tablets?: string) => {
      if (!date) return;
      const row: Row = { maternal_care_id: careId, supplement, visit_no: visitNo, date_given: date };
      if (tablets !== undefined) row.tablets = asNumberOrNull(tablets);
      supplementRows.set(supplementKey(row), row);
    };
    for (const i of range(5)) addSupplement("td", i, fieldValue(`td${i}_date`));
    if (form.deworming_tablet_2nd_trimester === "yes")
      addSupplement("deworming", 1, form.deworming_date_given);
    if (ironRegimen === "ifa" || ironRegimen === "mm")
      for (const i of range(6))
        addSupplement("iron", i, fieldValue(`${ironRegimen}_visit${i}_date`), fieldValue(`${ironRegimen}_visit${i}_tabs`));
    for (const i of CALCIUM_VISITS)
      addSupplement("calcium", i, fieldValue(`calcium_visit${i}_date`), fieldValue(`calcium_visit${i}_tabs`));
    for (const i of range(3))
      addSupplement("pnc_ifa", i, fieldValue(`postpartum_ifa_visit${i}_date`), fieldValue(`postpartum_ifa_visit${i}_tabs`));
    addSupplement("vitamin_a", 1, form.vitamin_a_date_completed);
    await syncRows("maternal_supplements", ["maternal_care_id", "supplement", "visit_no"], dbRef.current.supplements, supplementRows);

    // 4. prenatal_labs
    const labRows = new Map<string, Row>();
    const addLab = (test: string, date: string, positive: boolean | null, extra: Row = {}) => {
      if (!date) return;
      labRows.set(test, {
        maternal_care_id: careId,
        test,
        date_screened: date,
        is_positive: positive,
        ...extra,
      });
    };
    addLab("cbc", form.cbc_date_screened, form.cbc_result ? form.cbc_result === "with anemia" : null);
    addLab("gdm", form.gestational_diabetes_date_screened, form.gestational_diabetes_result ? form.gestational_diabetes_result === "positive" : null);
    addLab("hepb", form.hepatitis_b_date_screened, form.hepatitis_b_result ? form.hepatitis_b_result === "reactive" : null);
    addLab("hiv", form.hiv_date_screened, form.hiv_result ? form.hiv_result === "reactive" : null);
    addLab("syphilis", form.syphilis_date_screened, form.syphilis_result ? form.syphilis_result === "reactive" : null, {
      confirmatory_date: orNull(form.syphilis_confirmatory_date),
      confirmatory_positive: form.syphilis_confirmatory_result ? form.syphilis_confirmatory_result === "positive" : null,
      treated_benzathine: form.benzathine_penicillin_given ? form.benzathine_penicillin_given === "yes" : null,
    });
    await syncRows("prenatal_labs", ["maternal_care_id", "test"], dbRef.current.labs, labRows);

    // Re-read the stored rows so the next save compares against the real data.
    const child = await readChildRows(careId);
    dbRef.current.visits = toMap(child.visits, visitKey);
    dbRef.current.supplements = toMap(child.supplements, supplementKey);
    dbRef.current.labs = toMap(child.labs, labKey);
    setStoredBmi(bmi);
    return true;
  }

  async function handleSaveEntry() {
    if (isSaving || !validateForm()) return;
    setIsSaving(true);
    setSaveMessage("Saving changes...");
    try {
      const ok = await submitFieldData();
      if (ok) {
        // Reload what was saved so the newly saved values lock like the rest.
        await loadAll(true);
        setSaveErrors([]);
        setSaveMessage("Maternal Care record updated successfully. Saved values are now locked.");
      } else {
        setSaveErrors(["The record could not be saved. Check the console and try again."]);
        setSaveMessage("Unable to complete the Maternal Care save.");
      }
    } catch (error) {
      console.error("Maternal Care save failed:", error);
      setSaveErrors([errorMessage(error)]);
      setSaveMessage("Unable to complete the Maternal Care save. Check the error and database records before retrying.");
    } finally {
      setIsSaving(false);
    }
  }

  const indicator = (
    <>
      {/* Live missing / invalid fields indicator, with non-blocking warnings underneath */}
      <div
        className={`mt-3 rounded-lg border p-3 text-sm ${issues.length ? "border-red-300 bg-red-50 text-red-800" : warnings.length ? "border-amber-300 bg-amber-50 text-amber-800" : "border-emerald-300 bg-emerald-50 text-emerald-800"}`}
      >
        <p className="font-semibold">
          {issues.length
            ? `${issues.length} field(s) missing or invalid`
            : "All required fields complete"}
        </p>
        {issues.length > 0 && (
          <ul className="no-scrollbar mt-2 max-h-[40vh] list-disc space-y-1 overflow-y-auto pl-5 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
            {issues.map((issue, i) => (
              <li key={`${i}-${issue.message}`}>{issue.message}</li>
            ))}
          </ul>
        )}
        {warnings.length > 0 && (
          <div
            className={`mt-3 border-t pt-2 ${issues.length ? "border-red-300" : "border-amber-300"}`}
          >
            <p className="font-semibold text-amber-800">
              {warnings.length} warning(s)
            </p>
            <ul className="no-scrollbar mt-2 max-h-[40vh] list-disc space-y-1 overflow-y-auto pl-5 text-amber-800 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
              {warnings.map((warning, i) => (
                <li key={`${i}-${warning.message}`}>{warning.message}</li>
              ))}
            </ul>
          </div>
        )}
      </div>

      {/* Save progress / result */}
      {saveMessage && (
        <div
          role="status"
          aria-live="polite"
          className={`mt-3 rounded-lg border p-3 text-sm ${saveErrors.length ? "border-red-300 bg-red-50 text-red-800" : "border-emerald-300 bg-emerald-50 text-emerald-800"}`}
        >
          <p className="font-semibold">{saveMessage}</p>
          {saveErrors.length > 0 && (
            <ul className="mt-2 list-disc space-y-1 pl-5">
              {saveErrors.map((error, i) => (
                <li key={`${i}-${error}`}>{error}</li>
              ))}
            </ul>
          )}
        </div>
      )}
    </>
  );

  const total = PARTS.length;
  const pad = (n: number) => String(n).padStart(2, "0");

  // click on sidebar item or card header: open that partw
  function goTo(id: number) {
    setActive(id);
  }

  if (loadState !== "ready") {
    return (
      <div className="fixed inset-x-0 bottom-0 top-[48px] flex items-center justify-center bg-gradient-to-t from-pink-200 to-white p-6">
        <div className="rounded-2xl border border-black bg-white p-6 text-center text-sm">
          {loadState === "loading" && <p>Loading Maternal Care record...</p>}
          {loadState === "notfound" && <p>No Maternal Care record was found for this ID.</p>}
          {loadState === "error" && (
            <>
              <p className="font-semibold text-red-800">The record could not be loaded.</p>
              <p className="mt-1 text-slate-600">{loadError}</p>
              <button
                className="mt-3 rounded-lg bg-pink-500 px-4 py-2 font-medium text-white hover:bg-pink-700"
                onClick={() => loadAll()}
              >
                Try again
              </button>
            </>
          )}
        </div>
      </div>
    );
  }

  return (
    <LockedFieldsProvider value={lockedFields}>
    <div className="fixed inset-x-0 bottom-0 top-[48px] grid w-full grid-cols-1 grid-rows-[auto_1fr] gap-6 overflow-hidden bg-gradient-to-t from-pink-200 to-white p-6 md:grid-cols-[260px_1fr]">
      <div className="col-span-full">
        <BannerCard
          img={{ src: "/static/Maternalcare.png", alt: "Maternal care banner" }}
          icon={<Baby className="h-24 w-24 stroke-1" />}
          overlayColorClassName="bg-gradient-to-r from-pink-500 via-pink-300 via-55% to-pink-500/35"
          header="Maternal Care"
          headerClassName="text-lg"
          main="Edit Target Client List"
          mainClassName="text-3xl font-semibold"
          footer="Review and update a saved maternal care record"
          footerClassName="text-lg"
        />
      </div>
      {/* ASIDE: form parts tracker */}
      <aside className="no-scrollbar hidden min-h-0 overflow-y-auto [scrollbar-width:none] md:row-start-2 md:block [&::-webkit-scrollbar]:hidden">
        <nav className="rounded-2xl border border-black bg-white p-4">
          <div className="flex items-center justify-between text-xs font-medium uppercase">
            <span>Form parts</span>
            <span>
              {pad(active)} / {pad(total)}
            </span>
          </div>

          {/* progress bar follows the active part | dunno how to implement the %*/}
          <div className="mt-3 h-2 overflow-hidden rounded-full bg-slate-200">
            <div
              className="h-full rounded-full bg-pink-500  transition-all ease-in-out duration-500"
              style={{ width: `${(active / total) * 100}%` }}
            />
          </div>

          <ul className="mt-4 space-y-1">
            {PARTS.map((p) => {
              const IconComponent = p.icon;
              return (
                <li key={p.id}>
                  <button
                    type="button"
                    onClick={() => goTo(p.id)}
                    className={`flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-left text-sm ${active === p.id
                      ? "bg-pink-500 font-semibold text-white"
                      : "text-slate-600 hover:bg-pink-300"
                      }`}
                  >
                    {IconComponent && (
                      <IconComponent className="h-4 w-4 shrink-0" />
                    )}
                    <span className="min-w-0 leading-tight">
                      {pad(p.id)} · {p.title}
                    </span>
                  </button>
                </li>
              );
            })}
          </ul>
        </nav>
        {indicator}
      </aside>

      <div className="flex h-full min-h-0 flex-col md:row-start-2">
        {/* The sidebar is hidden on small screens, so show the indicator here instead. */}
        <div className="mb-3 md:hidden">{indicator}</div>
        <section data-form-scroll onBlurCapture={clampDateOnBlur} className="no-scrollbar min-h-0 flex-1 space-y-4 overflow-y-auto pb-6">
          {PARTS.map((p) => {
            const open = active === p.id;
            return (
              <article
                key={p.id}
                data-part={p.id}
                onFocusCapture={() => setActive(p.id)}
                className={`overflow-hidden rounded-xl border bg-white ${open ? "border-slate-600" : "border-slate-400"
                  }`}
              >
                <button
                  type="button"
                  onClick={() => goTo(p.id)}
                  aria-expanded={open}
                  className={`flex w-full items-center gap-2 px-4 py-2 text-left ${open ? "bg-pink-500 text-white" : "bg-slate-200"
                    }`}
                >
                  <span
                    className={`flex h-7 w-7 items-center justify-center rounded-md px-2 text-xs font-semibold ${open ? "bg-white bg-opacity-20" : "bg-slate-300"
                      }`}
                  >
                    {pad(p.id)}
                  </span>
                  <span className="text-sm font-semibold uppercase">
                    {p.heading}
                  </span>
                  <span className="ml-auto min-w-0 truncate pl-3 text-xs opacity-70">{p.hint}</span>
                </button>

                <div
                  className={`grid transition-all ease-in-out ${open ? "grid-rows-[1fr]" : "grid-rows-[0fr]"
                    }`}
                >
                  <div className="min-h-0 overflow-hidden">
                    <div className="px-5 pb-7 pt-5">
                      {p.id === 1 && (
                        <div className="grid grid-cols-12 gap-4">
                          <p className="col-span-12 normal-case text-xs text-slate-500">
                            Patient details are read-only here. Anything already saved is locked and can't be changed; blank fields can still be filled in.
                          </p>
                          <Field
                            label="Date of Assessment"
                            type="date"
                            className="col-span-12 sm:col-span-6 lg:col-span-2"
                            name="assessment_date"
                            value={form.assessment_date}
                            onChange={handleChange}
                            readOnly
                          />

                          <div className="hidden lg:block lg:col-span-6" />
                          <Field
                            label="Last name"
                            className="col-span-12 sm:col-span-5"
                            name="last_name"
                            disabled
                            value={form.last_name}
                            onChange={handleChange}
                          />
                          <Field
                            label="First name"
                            className="col-span-12 sm:col-span-5"
                            name="first_name"
                            disabled
                            value={form.first_name}
                            onChange={handleChange}
                          />
                          <Field
                            label="Middle Name"
                            className="col-span-6 sm:col-span-2"
                            name="middle_initial"
                            disabled
                            value={form.middle_initial}
                            onChange={handleChange}
                          />
                          <Field
                            label="Complete address"
                            className="col-span-12"
                            name="address"
                            disabled
                            value={form.address}
                            onChange={handleChange}
                          />
                          <Field
                            label="Date of birth"
                            type="date"
                            className="col-span-12 sm:col-span-4 lg:col-span-2"
                            name="birth_date"
                            disabled
                            value={form.birth_date}
                            onChange={handleChange}
                          />

                          <Field
                            label="LMP (Last Menstrual Period)"
                            max={todayISO}
                            type="date"
                            className="col-span-12 sm:col-span-6 lg:col-span-3"
                            name="lmp"
                            value={form.lmp}
                            onChange={handleChange}
                          />
                          <Field
                            label="EDD (Estimated Date of Delivery)"
                            type="date"
                            className="col-span-12 sm:col-span-6 lg:col-span-3"
                            name="edd"
                            value={form.edd}
                            readOnly
                          />

                          <Field
                            label="Age"
                            className="col-span-4 sm:col-span-2 lg:col-span-1"
                            name="age"
                            value={calculatedAge}
                            readOnly
                          />

                          <Field
                            label="Height"
                            className="col-span-4 sm:col-span-2 lg:col-span-1"
                            placeholder="cm"
                            name="height_cm"
                            value={form.height_cm}
                            onChange={handleChange}
                            onBlur={handleBlur}
                            error={errorFor("height_cm")}
                            inputMode="numeric"
                          />
                          <Field
                            label="Weight"
                            className="col-span-4 sm:col-span-2 lg:col-span-1"
                            placeholder="kg"
                            name="weight_kg"
                            value={form.weight_kg}
                            onChange={handleChange}
                            onBlur={handleBlur}
                            error={errorFor("weight_kg")}
                            inputMode="decimal"
                          />
                          <Field
                            label="BMI"
                            className="col-span-4 sm:col-span-2 lg:col-span-1"
                            name="bmi"
                            value={displayBmi}
                            readOnly
                          />
                          <Field
                            label="Gravida"
                            className="col-span-4 sm:col-span-2 lg:col-span-1"
                            name="gravida"
                            onBlur={handleBlur}
                            error={errorFor("gravida")}
                            value={form.gravida}
                            onChange={handleChange}
                            onKeyDown={blockNonDigitKeys}
                            type="number"
                            min="1"
                            step="1"
                          />
                          <Field
                            label="Parity"
                            className="col-span-4 sm:col-span-2 lg:col-span-1"
                            name="parity"
                            onBlur={handleBlur}
                            error={errorFor("parity")}
                            value={form.parity}
                            onChange={handleChange}
                            onKeyDown={blockNonDigitKeys}
                            type="number"
                            min="0"
                            step="1"
                          />
                        </div>
                      )}
                      {p.id === 2 && (
                        <div className="space-y-4">
                          <div className="grid grid-cols-12 gap-4 bg-[#f2f3fa] rounded-md py-2 px-3 lg:text-nowrap uppercase">
                            <div className="col-span-12 flex flex-col gap-2">
                              <div className="flex items-center gap-2 pb-1.5 border-b border-slate-300">
                                <ClipboardPlus className="h-6 w-6 shrink-0 text-pink-600" />
                                <h1 className="normal-case text-base font-bold tracking-wide text-slate-800">
                                  Prenatal Check-Up with BP Measurement
                                </h1>
                              </div>
                            </div>
                            <Field
                              label="Visit 1 (1st tri)"
                              max={todayISO}
                              type="date"
                              className="col-span-6 lg:col-span-3"
                              name="prenatal_visit1_date"
                              value={form.prenatal_visit1_date}
                              onChange={handleChange}
                            />
                            <div className="col-span-6 lg:col-span-2 flex items-end gap-1">
                              <Field
                                label="Systolic"
                                placeholder="mmHg"
                                className="w-full min-w-0"
                                name="prenatal_visit1_systolic"
                                onBlur={handleBlur}
                                error={errorFor("prenatal_visit1_systolic")}
                                value={form.prenatal_visit1_systolic}
                                onChange={handleChange}
                                onKeyDown={blockNonDigitKeys}
                                type="number"
                                min="1"
                                step="1"
                              />
                              <span className="h-10 flex items-center text-lg font-semibold text-slate-600 select-none">
                                /
                              </span>
                              <Field
                                label="Diastolic"
                                placeholder="mmHg"
                                className="w-full min-w-0"
                                name="prenatal_visit1_diastolic"
                                onBlur={handleBlur}
                                error={errorFor("prenatal_visit1_diastolic")}
                                value={form.prenatal_visit1_diastolic}
                                onChange={handleChange}
                                onKeyDown={blockNonDigitKeys}
                                type="number"
                                min="1"
                                step="1"
                              />
                            </div>

                            <Field
                              label="Visit 2 (2nd tri)"
                              max={todayISO}
                              type="date"
                              className="col-span-6 lg:col-span-3"
                              name="prenatal_visit2_date"
                              value={form.prenatal_visit2_date}
                              onChange={handleChange}
                            />

                            <div className="col-span-6 lg:col-span-2 flex items-end gap-1">
                              <Field
                                label="Systolic"
                                placeholder="mmHg"
                                className="w-full min-w-0"
                                name="prenatal_visit2_systolic"
                                onBlur={handleBlur}
                                error={errorFor("prenatal_visit2_systolic")}
                                value={form.prenatal_visit2_systolic}
                                onChange={handleChange}
                                onKeyDown={blockNonDigitKeys}
                                type="number"
                                min="1"
                                step="1"
                              />
                              <span className="h-10 flex items-center text-lg font-semibold text-slate-600 select-none">
                                /
                              </span>
                              <Field
                                label="Diastolic"
                                placeholder="mmHg"
                                className="w-full min-w-0"
                                name="prenatal_visit2_diastolic"
                                onBlur={handleBlur}
                                error={errorFor("prenatal_visit2_diastolic")}
                                value={form.prenatal_visit2_diastolic}
                                onChange={handleChange}
                                onKeyDown={blockNonDigitKeys}
                                type="number"
                                min="1"
                                step="1"
                              />
                            </div>

                            <Field
                              label="Visit 3 (2nd tri)"
                              max={todayISO}
                              type="date"
                              className="col-span-6 lg:col-span-3"
                              name="prenatal_visit3_date"
                              value={form.prenatal_visit3_date}
                              onChange={handleChange}
                            />
                            <div className="col-span-6 lg:col-span-2 flex items-end gap-1">
                              <Field
                                label="Systolic"
                                placeholder="mmHg"
                                className="w-full min-w-0"
                                name="prenatal_visit3_systolic"
                                onBlur={handleBlur}
                                error={errorFor("prenatal_visit3_systolic")}
                                value={form.prenatal_visit3_systolic}
                                onChange={handleChange}
                                onKeyDown={blockNonDigitKeys}
                                type="number"
                                min="1"
                                step="1"
                              />
                              <span className="h-10 flex items-center text-lg font-semibold text-slate-600 select-none">
                                /
                              </span>
                              <Field
                                label="Diastolic"
                                placeholder="mmHg"
                                className="w-full min-w-0"
                                name="prenatal_visit3_diastolic"
                                onBlur={handleBlur}
                                error={errorFor("prenatal_visit3_diastolic")}
                                value={form.prenatal_visit3_diastolic}
                                onChange={handleChange}
                                onKeyDown={blockNonDigitKeys}
                                type="number"
                                min="1"
                                step="1"
                              />
                            </div>

                            <Field
                              label="Visit 4 (3rd tri)"
                              max={todayISO}
                              type="date"
                              className="col-span-6 lg:col-span-3"
                              name="prenatal_visit4_date"
                              value={form.prenatal_visit4_date}
                              onChange={handleChange}
                            />
                            <div className="col-span-6 lg:col-span-2 flex items-end gap-1">
                              <Field
                                label="Systolic"
                                placeholder="mmHg"
                                className="w-full min-w-0"
                                name="prenatal_visit4_systolic"
                                onBlur={handleBlur}
                                error={errorFor("prenatal_visit4_systolic")}
                                value={form.prenatal_visit4_systolic}
                                onChange={handleChange}
                                onKeyDown={blockNonDigitKeys}
                                type="number"
                                min="1"
                                step="1"
                              />
                              <span className="h-10 flex items-center text-lg font-semibold text-slate-600 select-none">
                                /
                              </span>
                              <Field
                                label="Diastolic"
                                placeholder="mmHg"
                                className="w-full min-w-0"
                                name="prenatal_visit4_diastolic"
                                onBlur={handleBlur}
                                error={errorFor("prenatal_visit4_diastolic")}
                                value={form.prenatal_visit4_diastolic}
                                onChange={handleChange}
                                onKeyDown={blockNonDigitKeys}
                                type="number"
                                min="1"
                                step="1"
                              />
                            </div>

                            <Field
                              label="Visit 5 (3rd tri)"
                              max={todayISO}
                              type="date"
                              className="col-span-6 lg:col-span-3"
                              name="prenatal_visit5_date"
                              value={form.prenatal_visit5_date}
                              onChange={handleChange}
                            />
                            <div className="col-span-6 lg:col-span-2 flex items-end gap-1">
                              <Field
                                label="Systolic"
                                placeholder="mmHg"
                                className="w-full min-w-0"
                                name="prenatal_visit5_systolic"
                                onBlur={handleBlur}
                                error={errorFor("prenatal_visit5_systolic")}
                                value={form.prenatal_visit5_systolic}
                                onChange={handleChange}
                                onKeyDown={blockNonDigitKeys}
                                type="number"
                                min="1"
                                step="1"
                              />
                              <span className="h-10 flex items-center text-lg font-semibold text-slate-600 select-none">
                                /
                              </span>
                              <Field
                                label="Diastolic"
                                placeholder="mmHg"
                                className="w-full min-w-0"
                                name="prenatal_visit5_diastolic"
                                onBlur={handleBlur}
                                error={errorFor("prenatal_visit5_diastolic")}
                                value={form.prenatal_visit5_diastolic}
                                onChange={handleChange}
                                onKeyDown={blockNonDigitKeys}
                                type="number"
                                min="1"
                                step="1"
                              />
                            </div>

                            <Field
                              label="Visit 6 (3rd tri)"
                              max={todayISO}
                              type="date"
                              className="col-span-6 lg:col-span-3"
                              name="prenatal_visit6_date"
                              value={form.prenatal_visit6_date}
                              onChange={handleChange}
                            />
                            <div className="col-span-6 lg:col-span-2 flex items-end gap-1">
                              <Field
                                label="Systolic"
                                placeholder="mmHg"
                                className="w-full min-w-0"
                                name="prenatal_visit6_systolic"
                                onBlur={handleBlur}
                                error={errorFor("prenatal_visit6_systolic")}
                                value={form.prenatal_visit6_systolic}
                                onChange={handleChange}
                                onKeyDown={blockNonDigitKeys}
                                type="number"
                                min="1"
                                step="1"
                              />
                              <span className="h-10 flex items-center text-lg font-semibold text-slate-600 select-none">
                                /
                              </span>
                              <Field
                                label="Diastolic"
                                placeholder="mmHg"
                                className="w-full min-w-0"
                                name="prenatal_visit6_diastolic"
                                onBlur={handleBlur}
                                error={errorFor("prenatal_visit6_diastolic")}
                                value={form.prenatal_visit6_diastolic}
                                onChange={handleChange}
                                onKeyDown={blockNonDigitKeys}
                                type="number"
                                min="1"
                                step="1"
                              />
                            </div>

                            <Field
                              label="Visit 7 (3rd tri)"
                              max={todayISO}
                              type="date"
                              className="col-span-6 lg:col-span-3"
                              name="prenatal_visit7_date"
                              value={form.prenatal_visit7_date}
                              onChange={handleChange}
                            />
                            <div className="col-span-6 lg:col-span-2 flex items-end gap-1">
                              <Field
                                label="Systolic"
                                placeholder="mmHg"
                                className="w-full min-w-0"
                                name="prenatal_visit7_systolic"
                                onBlur={handleBlur}
                                error={errorFor("prenatal_visit7_systolic")}
                                value={form.prenatal_visit7_systolic}
                                onChange={handleChange}
                                onKeyDown={blockNonDigitKeys}
                                type="number"
                                min="1"
                                step="1"
                              />
                              <span className="h-10 flex items-center text-lg font-semibold text-slate-600 select-none">
                                /
                              </span>
                              <Field
                                label="Diastolic"
                                placeholder="mmHg"
                                className="w-full min-w-0"
                                name="prenatal_visit7_diastolic"
                                onBlur={handleBlur}
                                error={errorFor("prenatal_visit7_diastolic")}
                                value={form.prenatal_visit7_diastolic}
                                onChange={handleChange}
                                onKeyDown={blockNonDigitKeys}
                                type="number"
                                min="1"
                                step="1"
                              />
                            </div>

                            <Field
                              label="Visit 8 (3rd tri)"
                              max={todayISO}
                              type="date"
                              className="col-span-6 lg:col-span-3"
                              name="prenatal_visit8_date"
                              value={form.prenatal_visit8_date}
                              onChange={handleChange}
                            />
                            <div className="col-span-6 lg:col-span-2 flex items-end gap-1">
                              <Field
                                label="Systolic"
                                placeholder="mmHg"
                                className="w-full min-w-0"
                                name="prenatal_visit8_systolic"
                                onBlur={handleBlur}
                                error={errorFor("prenatal_visit8_systolic")}
                                value={form.prenatal_visit8_systolic}
                                onChange={handleChange}
                                onKeyDown={blockNonDigitKeys}
                                type="number"
                                min="1"
                                step="1"
                              />
                              <span className="h-10 flex items-center text-lg font-semibold text-slate-600 select-none">
                                /
                              </span>
                              <Field
                                label="Diastolic"
                                placeholder="mmHg"
                                className="w-full min-w-0"
                                name="prenatal_visit8_diastolic"
                                onBlur={handleBlur}
                                error={errorFor("prenatal_visit8_diastolic")}
                                value={form.prenatal_visit8_diastolic}
                                onChange={handleChange}
                                onKeyDown={blockNonDigitKeys}
                                type="number"
                                min="1"
                                step="1"
                              />
                            </div>
                          </div>
                          <div className="bg-[#f2f3fa] rounded-md py-2 px-3 text-xs font-medium uppercase space-y-2">
                            <div className="grid grid-cols-12 md:grid-cols-12 gap-4 divide-x divide-gray-300">
                              <RadioField accent="pink"
                                label="COMPLETED 8ANC? (from visits)"
                                name="prenatal_completed_8anc"
                                value={prenatalCompleted8anc}
                                disabled
                                className="col-span-6 lg:col-span-5"
                                options={[
                                  { value: "yes", label: "yes" },
                                  { value: "no", label: "No" },
                                ]}
                              />
                              <RadioField accent="pink"
                                label="with elevated BP? (from readings)"
                                name="prenatal_with_elevated_bp"
                                value={prenatalElevatedBp}
                                disabled
                                className="col-span-6 lg:col-span-5"
                                options={[
                                  { value: "yes", label: "yes" },
                                  { value: "no", label: "No" },
                                ]}
                              />

                              <RadioField accent="pink"
                                label="High BP & Referred?"
                                name="prenatal_high_bp_referred"
                                value={form.prenatal_high_bp_referred}
                                className="col-span-6 lg:col-span-5"
                                onChange={(e) =>
                                  setForm({
                                    ...form,
                                    prenatal_high_bp_referred: e.target.value,
                                    prenatal_date_referred:
                                      e.target.value === "yes" ? form.prenatal_date_referred : "",
                                  })
                                }
                                options={[
                                  { value: "yes", label: "yes" },
                                  { value: "no", label: "No" },
                                ]}
                              />
                              <Field
                                label="Date referred"
                                max={todayISO}
                                type="date"
                                className={`grid grid-rows-[1fr_auto] grid-cols-1 col-span-6 lg:col-span-3 text-base transition-opacity ${form.prenatal_high_bp_referred !== "yes" ? "pointer-events-none select-none opacity-65" : ""}`}
                                name="prenatal_date_referred"
                                value={form.prenatal_date_referred}
                                disabled={form.prenatal_high_bp_referred !== "yes"}
                                onChange={handleChange}
                              />
                              <RadioField accent="pink"
                                label="WITH DANGER SIGNS?"
                                name="prenatal_with_danger_signs"
                                value={form.prenatal_with_danger_signs}
                                className="col-span-6 lg:col-span-5"
                                onChange={(e) =>
                                  setForm({
                                    ...form,
                                    prenatal_with_danger_signs: e.target.value,
                                    prenatal_specify_danger_sign:
                                      e.target.value === "yes"
                                        ? form.prenatal_specify_danger_sign
                                        : "",
                                  })
                                }
                                options={[
                                  { value: "yes", label: "yes" },
                                  { value: "no", label: "No" },
                                ]}
                              />
                              {renderDangerSigns(
                                "prenatal_specify_danger_sign",
                                form.prenatal_with_danger_signs === "yes",
                                "col-span-6 lg:col-span-3",
                              )}
                              <RadioField accent="pink"
                                label="Residency Status"
                                name="prenatal_residency_status"
                                value={form.prenatal_residency_status}
                                className="col-span-12 lg:col-span-5"
                                onChange={(e) =>
                                  setForm({
                                    ...form,
                                    prenatal_residency_status: e.target.value,
                                    prenatal_residency_date:
                                      isTransferStatus(e.target.value)
                                        ? form.prenatal_residency_date
                                        : "",
                                  })
                                }
                                options={[
                                  {
                                    value: "A",
                                    label: "Resident",
                                  },
                                  {
                                    value: "B",
                                    label: "Trans-In",
                                  },
                                  {
                                    value: "C",
                                    label: "Trans-Out",
                                  },
                                ]}
                              />
                              <Field
                                label="Date"
                                max={todayISO}
                                type="date"
                                className={`col-span-12 lg:col-span-3 text-base transition-opacity ${!isTransferStatus(form.prenatal_residency_status) ? "pointer-events-none select-none opacity-65" : ""}`}
                                name="prenatal_residency_date"
                                value={form.prenatal_residency_date}
                                disabled={!isTransferStatus(form.prenatal_residency_status)}
                                onChange={handleChange}
                              />
                              <Field
                                label="Weight"
                                placeholder="kg"
                                className="col-span-6 lg:col-span-1 text-base"
                                name="prenatal_weight"
                                disabled
                                value={form.weight_kg}
                                onChange={handleChange}
                              />
                              <Field
                                label="BMI"
                                className="col-span-6 lg:col-span-1 text-base"
                                name="prenatal_bmi"
                                value={displayBmi}
                                disabled
                              />
                              <Field
                                label="Nutritional Status"
                                className="col-span-12 lg:col-span-2 text-base"
                                name="nutritional_status"
                                disabled
                                value={nutritional_status}
                                onChange={handleChange}
                              />
                            </div>
                            <br></br>
                            <div className="col-span-12 flex flex-col gap-2">
                              <div className="flex items-center gap-2 pb-1.5 border-b border-slate-300">
                                <Syringe className="h-6 w-6 shrink-0 text-pink-600" />
                                <h1 className="normal-case col-span-12 text-base font-bold gap-2">
                                  Immunization - Tetanus Diphtheria (TD) -
                                  Containing Vaccine Dates
                                </h1>
                                <hr className="col-span-12 border-t border-gray-400" />
                              </div>
                              <div className="grid grid-cols-12 gap-4">
                                <Field
                                  label="TD 1"
                                  max={todayISO}
                                  type="date"
                                  className="col-span-6 lg:col-span-2 text-base"
                                  name="td1_date"
                                  value={form.td1_date}
                                  onChange={handleChange}
                                />
                                <Field
                                  label="TD 2"
                                  max={todayISO}
                                  type="date"
                                  className="col-span-6 lg:col-span-2 text-base"
                                  name="td2_date"
                                  value={form.td2_date}
                                  onChange={handleChange}
                                />
                                <Field
                                  label="TD 3"
                                  max={todayISO}
                                  type="date"
                                  className="col-span-6 lg:col-span-2 text-base"
                                  name="td3_date"
                                  value={form.td3_date}
                                  onChange={handleChange}
                                />
                                <Field
                                  label="TD 4"
                                  max={todayISO}
                                  type="date"
                                  className="col-span-6 lg:col-span-2 text-base"
                                  name="td4_date"
                                  value={form.td4_date}
                                  onChange={handleChange}
                                />
                                <Field
                                  label="TD 5"
                                  max={todayISO}
                                  type="date"
                                  className="col-span-6 lg:col-span-2 text-base"
                                  name="td5_date"
                                  value={form.td5_date}
                                  onChange={handleChange}
                                />
                              </div>
                              <Field
                                label="REMARKS/ACTION TAKEN"
                                className="col-span-12"
                                name="prenatal_remarks"
                                onBlur={handleBlur}
                                error={errorFor("prenatal_remarks")}
                                value={form.prenatal_remarks}
                                onChange={handleChange}
                              />
                            </div>
                          </div>
                        </div>
                      )}
                      {p.id === 3 && (
                        <div className="space-y-4">
                          <div className="bg-[#f2f3fa] rounded-md py-2 px-3 text-xs font-medium uppercase space-y-2">
                            <div className="grid grid-cols-12 md:grid-cols-12 gap-4">
                              <RadioField accent="pink"
                                label="deworming tablet during 2nd trimester?"
                                name="deworming_tablet_2nd_trimester"
                                value={form.deworming_tablet_2nd_trimester}
                                className="col-span-12 lg:col-span-5"
                                onChange={(e) =>
                                  setForm({
                                    ...form,
                                    deworming_tablet_2nd_trimester: e.target.value,
                                    deworming_date_given:
                                      e.target.value === "yes" ? form.deworming_date_given : "",
                                  })
                                }
                                options={[
                                  { value: "yes", label: "yes" },
                                  { value: "no", label: "No" },
                                ]}
                              />
                              <Field
                                label="Date Given"
                                max={todayISO}
                                type="date"
                                className={`col-span-12 lg:col-span-3 text-base transition-opacity ${form.deworming_tablet_2nd_trimester !== "yes" ? "pointer-events-none select-none opacity-65" : ""}`}
                                name="deworming_date_given"
                                value={form.deworming_date_given}
                                disabled={form.deworming_tablet_2nd_trimester !== "yes"}
                                onChange={handleChange}
                              />
                            </div>
                            <div className="rounded-lg border border-pink-200 bg-white p-3">
                              <RadioField accent="pink"
                                label="Iron supplementation regimen (select one)"
                                name="iron_regimen"
                                value={form.iron_regimen}
                                className="col-span-12 "
                                onChange={(e) =>
                                  handleIronRegimenChange(
                                    e.target.value as "ifa" | "mm",
                                  )
                                }
                                options={[
                                  {
                                    value: "ifa",
                                    label: "Iron with Folic Acid (IFA)",
                                  },
                                  {
                                    value: "mm",
                                    label: "Multiple Micronutrient (MM)",
                                  },
                                ]}
                              />
                              <p className="mt-2 text-xs normal-case text-slate-500">
                                Only the selected regimen can be recorded for
                                this maternal care entry.
                              </p>
                            </div>
                            {form.iron_regimen === "ifa" && (
                              <>
                                <br></br>
                                <div className="col-span-12 flex flex-col gap-2">
                                  <div className="flex items-center gap-2 pb-1.5 border-b border-slate-300">
                                    <PillBottle className="h-6 w-6 shrink-0 text-pink-600" />
                                    <h1 className="normal-case text-base font-bold tracking-wide text-slate-800">
                                      Iron with Folic Acid (IFA)
                                    </h1>
                                    <hr className="border-t border-gray-400" />
                                  </div>
                                </div>
                                <div className="grid grid-cols-12 gap-4">
                                  <Field
                                    label="tabs"
                                    placeholder="No."
                                    className="col-span-4 lg:col-span-1 text-base"
                                    name="ifa_visit1_tabs"
                                    value={form.ifa_visit1_tabs}
                                    onChange={handleChange}
                                    onKeyDown={blockNonDigitKeys}
                                    error={positiveError(form.ifa_visit1_tabs)}
                                    type="number"
                                    min="1"
                                    step="1"
                                  />
                                  <Field
                                    label="Visit 1 (1st tri)"
                                    max={todayISO}
                                    type="date"
                                    className="col-span-8 lg:col-span-3 text-base"
                                    name="ifa_visit1_date"
                                    value={form.ifa_visit1_date}
                                    onChange={handleChange}
                                  />
                                  <Field
                                    label="tabs"
                                    placeholder="No."
                                    className="col-span-4 lg:col-span-1 text-base"
                                    name="ifa_visit2_tabs"
                                    value={form.ifa_visit2_tabs}
                                    onChange={handleChange}
                                    onKeyDown={blockNonDigitKeys}
                                    error={positiveError(form.ifa_visit2_tabs)}
                                    type="number"
                                    min="1"
                                    step="1"
                                  />
                                  <Field
                                    label="Visit 2 (2nd tri)"
                                    max={todayISO}
                                    type="date"
                                    className="col-span-8 lg:col-span-3 text-base"
                                    name="ifa_visit2_date"
                                    value={form.ifa_visit2_date}
                                    onChange={handleChange}
                                  />
                                  <Field
                                    label="tabs"
                                    placeholder="No."
                                    className="col-span-4 lg:col-span-1 text-base"
                                    name="ifa_visit3_tabs"
                                    value={form.ifa_visit3_tabs}
                                    onChange={handleChange}
                                    onKeyDown={blockNonDigitKeys}
                                    error={positiveError(form.ifa_visit3_tabs)}
                                    type="number"
                                    min="1"
                                    step="1"
                                  />
                                  <Field
                                    label="Visit 3 (2rd tri)"
                                    max={todayISO}
                                    type="date"
                                    className="col-span-8 lg:col-span-3 text-base"
                                    name="ifa_visit3_date"
                                    value={form.ifa_visit3_date}
                                    onChange={handleChange}
                                  />
                                  <Field
                                    label="tabs"
                                    placeholder="No."
                                    className="col-span-4 lg:col-span-1 text-base"
                                    name="ifa_visit4_tabs"
                                    value={form.ifa_visit4_tabs}
                                    onChange={handleChange}
                                    onKeyDown={blockNonDigitKeys}
                                    error={positiveError(form.ifa_visit4_tabs)}
                                    type="number"
                                    min="1"
                                    step="1"
                                  />
                                  <Field
                                    label="Visit 4 (3rd tri)"
                                    max={todayISO}
                                    type="date"
                                    className="col-span-8 lg:col-span-3 text-base"
                                    name="ifa_visit4_date"
                                    value={form.ifa_visit4_date}
                                    onChange={handleChange}
                                  />
                                  <Field
                                    label="tabs"
                                    placeholder="No."
                                    className="col-span-4 lg:col-span-1 text-base"
                                    name="ifa_visit5_tabs"
                                    value={form.ifa_visit5_tabs}
                                    onChange={handleChange}
                                    onKeyDown={blockNonDigitKeys}
                                    error={positiveError(form.ifa_visit5_tabs)}
                                    type="number"
                                    min="1"
                                    step="1"
                                  />
                                  <Field
                                    label="Visit 5 (3rd tri)"
                                    max={todayISO}
                                    type="date"
                                    className="col-span-8 lg:col-span-3 text-base"
                                    name="ifa_visit5_date"
                                    value={form.ifa_visit5_date}
                                    onChange={handleChange}
                                  />
                                  <Field
                                    label="tabs"
                                    placeholder="No."
                                    className="col-span-4 lg:col-span-1 text-base"
                                    name="ifa_visit6_tabs"
                                    value={form.ifa_visit6_tabs}
                                    onChange={handleChange}
                                    onKeyDown={blockNonDigitKeys}
                                    error={positiveError(form.ifa_visit6_tabs)}
                                    type="number"
                                    min="1"
                                    step="1"
                                  />
                                  <Field
                                    label="Visit 6 (3rd tri)"
                                    max={todayISO}
                                    type="date"
                                    className="col-span-8 lg:col-span-3 text-base"
                                    name="ifa_visit6_date"
                                    value={form.ifa_visit6_date}
                                    onChange={handleChange}
                                  />
                                  <RadioField accent="pink"
                                    label="ifa completed?"
                                    name="ifa_completed"
                                    value={form.ifa_completed}
                                    className="col-span-12 lg:col-span-5"
                                    onChange={(e) => {
                                      const val = e.target.value;
                                      setForm({
                                        ...form,
                                        ifa_completed: val,
                                        ifa_date_completed:
                                          val === "yes"
                                            ? form.ifa_date_completed
                                            : "",
                                      });
                                    }}
                                    options={[
                                      { value: "yes", label: "yes" },
                                      { value: "no", label: "No" },
                                    ]}
                                  />{" "}
                                  <Field
                                    label="If yes, Date completed"
                                    max={todayISO}
                                    type="date"
                                    className="col-span-12 lg:col-span-3 text-base"
                                    name="ifa_date_completed"
                                    value={form.ifa_date_completed}
                                    disabled={form.ifa_completed !== "yes"}
                                    onChange={handleChange}
                                  />
                                </div>
                              </>
                            )}
                            {form.iron_regimen === "mm" && (
                              <>
                                <div className="col-span-12 flex flex-col gap-2">
                                  <div className="flex items-center gap-2 pb-1.5 border-b border-slate-300">
                                    <PillBottle className="h-6 w-6 shrink-0 text-pink-600" />
                                    <h1 className="normal-case text-base font-bold tracking-wide text-slate-800">
                                      Multiple Micronutrient (MM)
                                    </h1>
                                    <hr className="border-t border-gray-400" />
                                  </div>
                                </div>
                                <div className="grid grid-cols-12 gap-4">
                                  <Field
                                    label="tabs"
                                    placeholder="No."
                                    className="col-span-4 lg:col-span-1 text-base"
                                    name="mm_visit1_tabs"
                                    value={form.mm_visit1_tabs}
                                    onChange={handleChange}
                                    onKeyDown={blockNonDigitKeys}
                                    error={positiveError(form.mm_visit1_tabs)}
                                    type="number"
                                    min="1"
                                    step="1"
                                  />
                                  <Field
                                    label="Visit 1 (1st tri)"
                                    max={todayISO}
                                    type="date"
                                    className="col-span-8 lg:col-span-3 text-base"
                                    name="mm_visit1_date"
                                    value={form.mm_visit1_date}
                                    onChange={handleChange}
                                  />

                                  <Field
                                    label="tabs"
                                    placeholder="No."
                                    className="col-span-4 lg:col-span-1 text-base"
                                    name="mm_visit2_tabs"
                                    value={form.mm_visit2_tabs}
                                    onChange={handleChange}
                                    onKeyDown={blockNonDigitKeys}
                                    error={positiveError(form.mm_visit2_tabs)}
                                    type="number"
                                    min="1"
                                    step="1"
                                  />
                                  <Field
                                    label="Visit 2 (2nd tri)"
                                    max={todayISO}
                                    type="date"
                                    className="col-span-8 lg:col-span-3 text-base"
                                    name="mm_visit2_date"
                                    value={form.mm_visit2_date}
                                    onChange={handleChange}
                                  />

                                  <Field
                                    label="tabs"
                                    placeholder="No."
                                    className="col-span-4 lg:col-span-1 text-base"
                                    name="mm_visit3_tabs"
                                    value={form.mm_visit3_tabs}
                                    onChange={handleChange}
                                    onKeyDown={blockNonDigitKeys}
                                    error={positiveError(form.mm_visit3_tabs)}
                                    type="number"
                                    min="1"
                                    step="1"
                                  />
                                  <Field
                                    label="Visit 3 (2nd tri)"
                                    max={todayISO}
                                    type="date"
                                    className="col-span-8 lg:col-span-3 text-base"
                                    name="mm_visit3_date"
                                    value={form.mm_visit3_date}
                                    onChange={handleChange}
                                  />

                                  <Field
                                    label="tabs"
                                    placeholder="No."
                                    className="col-span-4 lg:col-span-1 text-base"
                                    name="mm_visit4_tabs"
                                    value={form.mm_visit4_tabs}
                                    onChange={handleChange}
                                    onKeyDown={blockNonDigitKeys}
                                    error={positiveError(form.mm_visit4_tabs)}
                                    type="number"
                                    min="1"
                                    step="1"
                                  />
                                  <Field
                                    label="Visit 4 (3rd tri)"
                                    max={todayISO}
                                    type="date"
                                    className="col-span-8 lg:col-span-3 text-base"
                                    name="mm_visit4_date"
                                    value={form.mm_visit4_date}
                                    onChange={handleChange}
                                  />

                                  <Field
                                    label="tabs"
                                    placeholder="No."
                                    className="col-span-4 lg:col-span-1 text-base"
                                    name="mm_visit5_tabs"
                                    value={form.mm_visit5_tabs}
                                    onChange={handleChange}
                                    onKeyDown={blockNonDigitKeys}
                                    error={positiveError(form.mm_visit5_tabs)}
                                    type="number"
                                    min="1"
                                    step="1"
                                  />
                                  <Field
                                    label="Visit 5 (3rd tri)"
                                    max={todayISO}
                                    type="date"
                                    className="col-span-8 lg:col-span-3 text-base"
                                    name="mm_visit5_date"
                                    value={form.mm_visit5_date}
                                    onChange={handleChange}
                                  />

                                  <Field
                                    label="tabs"
                                    placeholder="No."
                                    className="col-span-4 lg:col-span-1 text-base"
                                    name="mm_visit6_tabs"
                                    value={form.mm_visit6_tabs}
                                    onChange={handleChange}
                                    onKeyDown={blockNonDigitKeys}
                                    error={positiveError(form.mm_visit6_tabs)}
                                    type="number"
                                    min="1"
                                    step="1"
                                  />
                                  <Field
                                    label="Visit 6 (3rd tri)"
                                    max={todayISO}
                                    type="date"
                                    className="col-span-8 lg:col-span-3 text-base"
                                    name="mm_visit6_date"
                                    value={form.mm_visit6_date}
                                    onChange={handleChange}
                                  />

                                  <RadioField accent="pink"
                                    label="MM completed?"
                                    name="mm_completed"
                                    value={form.mm_completed}
                                    className="col-span-12 lg:col-span-5"
                                    onChange={(e) => {
                                      const val = e.target.value;
                                      setForm({
                                        ...form,
                                        mm_completed: val,
                                        mm_date_completed:
                                          val === "yes"
                                            ? form.mm_date_completed
                                            : "",
                                      });
                                    }}
                                    options={[
                                      { value: "yes", label: "yes" },
                                      { value: "no", label: "No" },
                                    ]}
                                  />
                                  <Field
                                    label="If yes, Date completed"
                                    max={todayISO}
                                    type="date"
                                    className="col-span-12 lg:col-span-3 text-base"
                                    name="mm_date_completed"
                                    value={form.mm_date_completed}
                                    disabled={form.mm_completed !== "yes"}
                                    onChange={handleChange}
                                  />
                                </div>
                              </>
                            )}
                            <br></br>

                            <div className="col-span-12 flex flex-col gap-2">
                              <div className="flex items-center gap-2 pb-1.5 border-b border-slate-300">
                                <PillBottle className="h-6 w-6 shrink-0 text-pink-600" />
                                <h1 className="normal-case text-base font-bold tracking-wide text-slate-800">
                                  Calcium Carbonate (CC)
                                </h1>
                                <hr className="border-t border-gray-400" />
                              </div>
                            </div>
                            <div className="grid grid-cols-12 gap-4">
                              <Field
                                label="tabs"
                                placeholder="No."
                                className="col-span-4 lg:col-span-1 text-base"
                                name="calcium_visit2_tabs"
                                value={form.calcium_visit2_tabs}
                                onChange={handleChange}
                                onKeyDown={blockNonDigitKeys}
                                error={positiveError(form.calcium_visit2_tabs)}
                                type="number"
                                min="1"
                                step="1"
                              />
                              <Field
                                label="Visit 2 (2nd tri)"
                                max={todayISO}
                                type="date"
                                className="col-span-8 lg:col-span-3 text-base"
                                name="calcium_visit2_date"
                                value={form.calcium_visit2_date}
                                onChange={handleChange}
                              />

                              <Field
                                label="tabs"
                                placeholder="No."
                                className="col-span-4 lg:col-span-1 text-base"
                                name="calcium_visit3_tabs"
                                value={form.calcium_visit3_tabs}
                                onChange={handleChange}
                                onKeyDown={blockNonDigitKeys}
                                error={positiveError(form.calcium_visit3_tabs)}
                                type="number"
                                min="1"
                                step="1"
                              />
                              <Field
                                label="Visit 3 (2nd tri)"
                                max={todayISO}
                                type="date"
                                className="col-span-8 lg:col-span-3 text-base"
                                name="calcium_visit3_date"
                                value={form.calcium_visit3_date}
                                onChange={handleChange}
                              />

                              <Field
                                label="tabs"
                                placeholder="No."
                                className="col-span-4 lg:col-span-1 text-base"
                                name="calcium_visit4_tabs"
                                value={form.calcium_visit4_tabs}
                                onChange={handleChange}
                                onKeyDown={blockNonDigitKeys}
                                error={positiveError(form.calcium_visit4_tabs)}
                                type="number"
                                min="1"
                                step="1"
                              />
                              <Field
                                label="Visit 4 (3rd tri)"
                                max={todayISO}
                                type="date"
                                className="col-span-8 lg:col-span-3 text-base"
                                name="calcium_visit4_date"
                                value={form.calcium_visit4_date}
                                onChange={handleChange}
                              />

                              <RadioField accent="pink"
                                label="CC Completed?"
                                name="calcium_completed"
                                value={form.calcium_completed}
                                className="col-span-6 lg:col-span-5"
                                onChange={(e) => {
                                  const val = e.target.value;
                                  setForm({
                                    ...form,
                                    calcium_completed: val,
                                    calcium_date_completed:
                                      val === "yes" ? form.calcium_date_completed : "",
                                  });
                                }}
                                options={[
                                  { value: "yes", label: "yes" },
                                  { value: "no", label: "No" },
                                ]}
                              />
                              <Field
                                label="If yes, Date completed"
                                max={todayISO}
                                type="date"
                                className="col-span-12 lg:col-span-3 text-base"
                                name="calcium_date_completed"
                                value={form.calcium_date_completed}
                                disabled={form.calcium_completed !== "yes"}
                                onChange={handleChange}
                              />
                            </div>
                          </div>
                        </div>
                      )}
                      {p.id === 4 && (
                        <div className="col-span-12 flex flex-col gap-2">
                          <div className="flex items-center gap-2 pb-1.5 border-b border-slate-300">
                            <FlaskConical className="h-6 w-6 shrink-0 text-pink-600" />
                            <h1 className="normal-case text-base font-bold tracking-wide text-slate-800">
                              Laboratory Results
                            </h1>
                          </div>

                          <div className="space-y-4">
                            <div className="bg-[#f2f3fa] rounded-md py-2 px-3 text-xs font-medium uppercase space-y-2">
                              <div className="grid grid-cols-12 items-end gap-2 bg-[#f2f3fa] rounded-md py-2 px-1 text-nowrap uppercase">
                                <div className="col-span-12">
                                  <h2 className="text-base font-medium">
                                    cbc / hgb & hct
                                  </h2>
                                </div>
                                <Field
                                  label="Date screened"
                                  max={todayISO}
                                  type="date"
                                  className="col-span-12 lg:col-span-3 text-base"
                                  name="cbc_date_screened"
                                  value={form.cbc_date_screened}
                                  onChange={handleChange}
                                />
                                <RadioField accent="pink"
                                  label="Result"
                                  name="cbc_result"
                                  value={form.cbc_result}
                                  className="col-span-12 lg:col-span-5 "
                                  onChange={(e) =>
                                    setForm({
                                      ...form,
                                      cbc_result: e.target.value,
                                    })
                                  }
                                  options={[
                                    {
                                      value: "with anemia",
                                      label: "w/ anemia",
                                    },
                                    {
                                      value: "without anemia",
                                      label: "w/o anemia",
                                    },
                                  ]}
                                />
                              </div>
                              <div className="grid grid-cols-12 items-end gap-2 bg-[#f2f3fa] rounded-md py-2 px-1 text-nowrap uppercase">
                                <div className="col-span-12">
                                  <h1 className="text-base font-medium">
                                    GESTATIONAL DIABETES
                                  </h1>
                                </div>
                                <Field
                                  label="Date screened"
                                  max={todayISO}
                                  type="date"
                                  className="col-span-12 lg:col-span-3 text-base"
                                  name="gestational_diabetes_date_screened"
                                  value={form.gestational_diabetes_date_screened}
                                  onChange={handleChange}
                                />
                                <RadioField accent="pink"
                                  label="Result"
                                  name="gestational_diabetes_result"
                                  value={form.gestational_diabetes_result}
                                  className="col-span-12 lg:col-span-5"
                                  onChange={(e) =>
                                    setForm({
                                      ...form,
                                      gestational_diabetes_result: e.target.value,
                                    })
                                  }
                                  options={[
                                    { value: "positive", label: "positive" },
                                    { value: "negative", label: "negative" },
                                  ]}
                                />
                              </div>
                              <div className="grid grid-cols-12 items-end gap-2 bg-[#f2f3fa] rounded-md py-2 px-1 text-nowrap uppercase">
                                <div className="col-span-12">
                                  <h1 className="text-base font-medium">
                                    hepatitis b
                                  </h1>
                                </div>
                                <Field
                                  label="Date screened"
                                  max={todayISO}
                                  type="date"
                                  className="col-span-12 lg:col-span-3 text-base"
                                  name="hepatitis_b_date_screened"
                                  value={form.hepatitis_b_date_screened}
                                  onChange={handleChange}
                                />
                                <RadioField accent="pink"
                                  label="Result"
                                  name="hepatitis_b_result"
                                  value={form.hepatitis_b_result}
                                  className="col-span-12 lg:col-span-5"
                                  onChange={(e) =>
                                    setForm({
                                      ...form,
                                      hepatitis_b_result: e.target.value,
                                    })
                                  }
                                  options={[
                                    { value: "reactive", label: "reactive" },
                                    {
                                      value: "non-reactive",
                                      label: "non-reactive",
                                    },
                                  ]}
                                />
                              </div>
                              <div className="grid grid-cols-12 items-end gap-2 bg-[#f2f3fa] rounded-md py-2 px-1 text-nowrap uppercase">
                                <div className="col-span-12">
                                  <h1 className="text-base font-medium">hiv</h1>
                                </div>
                                <Field
                                  label="Date screened"
                                  max={todayISO}
                                  type="date"
                                  className="col-span-12 lg:col-span-3 text-base"
                                  name="hiv_date_screened"
                                  value={form.hiv_date_screened}
                                  onChange={handleChange}
                                />
                                <RadioField accent="pink"
                                  label="Result"
                                  name="hiv_result"
                                  value={form.hiv_result}
                                  className="col-span-12 lg:col-span-5"
                                  onChange={(e) =>
                                    setForm({
                                      ...form,
                                      hiv_result: e.target.value,
                                    })
                                  }
                                  options={[
                                    { value: "reactive", label: "reactive" },
                                    {
                                      value: "non-reactive",
                                      label: "non-reactive",
                                    },
                                  ]}
                                />
                              </div>
                              <div className="grid grid-cols-12 items-end gap-2 bg-[#f2f3fa] rounded-md py-2 px-1 text-nowrap uppercase">
                                <div className="col-span-12">
                                  <h1 className="text-base font-medium">
                                    syphilis
                                  </h1>
                                </div>

                                <Field
                                  label="Date screened"
                                  max={todayISO}
                                  type="date"
                                  className="col-span-12 lg:col-span-3 text-base"
                                  name="syphilis_date_screened"
                                  value={form.syphilis_date_screened}
                                  onChange={handleChange}
                                />

                                <RadioField accent="pink"
                                  label="Result"
                                  name="syphilis_result"
                                  value={form.syphilis_result}
                                  className="col-span-12 lg:col-span-8"
                                  onChange={(e) =>
                                    setForm({
                                      ...form,
                                      syphilis_result: e.target.value,
                                    })
                                  }
                                  options={[
                                    {
                                      value: "reactive",
                                      label: "reactive",
                                    },
                                    {
                                      value: "non-reactive",
                                      label: "non-reactive",
                                    },
                                  ]}
                                />

                                <Field
                                  label="Date of Confirmatory"
                                  max={todayISO}
                                  type="date"
                                  className="col-span-12 lg:col-span-3 text-base py-2"
                                  name="syphilis_confirmatory_date"
                                  value={form.syphilis_confirmatory_date}
                                  onChange={handleChange}
                                />

                                <RadioField accent="pink"
                                  label="Result"
                                  name="syphilis_confirmatory_result"
                                  value={form.syphilis_confirmatory_result}
                                  className="col-span-12 lg:col-span-8 lg:py-2"
                                  onChange={(e) =>
                                    setForm({
                                      ...form,
                                      syphilis_confirmatory_result: e.target.value,
                                    })
                                  }
                                  options={[
                                    {
                                      value: "positive",
                                      label: "positive",
                                    },
                                    {
                                      value: "negative",
                                      label: "negative",
                                    },
                                  ]}
                                />

                                <RadioField accent="pink"
                                  label="Given at least 1 dose of benzathine penicillin 2.4 mU at least 30 days prior to delivery"
                                  name="benzathine_penicillin_given"
                                  value={form.benzathine_penicillin_given}
                                  className="col-span-12 lg:col-span-12 text-wrap"
                                  onChange={(e) =>
                                    setForm({
                                      ...form,
                                      benzathine_penicillin_given: e.target.value,
                                    })
                                  }
                                  options={[
                                    { value: "yes", label: "yes" },
                                    { value: "no", label: "no" },
                                  ]}
                                />
                                <Field
                                  label="REMARKS/ACTION TAKEN"
                                  className="col-span-12 py-2"
                                  name="lab_remarks"
                                  onBlur={handleBlur}
                                  error={errorFor("lab_remarks")}
                                  value={form.lab_remarks}
                                  onChange={handleChange}
                                />
                                <div className="col-span-6 " />
                              </div>
                            </div>
                          </div>
                        </div>
                      )}
                      {p.id === 5 && (
                        <div className="space-y-4">
                          <div className="bg-[#f2f3fa] rounded-md py-2 px-3 text-xs font-medium uppercase space-y-2">
                            <div className="grid grid-cols-12 md:grid-cols-12 gap- divide-x divide-gray-300">
                              <div className="col-span-12 flex flex-col gap-2">
                                <div className="flex items-center gap-2 pb-1.5 border-b border-slate-300">
                                  <HeartHandshake className="h-6 w-6 shrink-0 text-pink-600" />
                                  <h1 className="normal-case text-base  font-bold tracking-wide text-slate-800">
                                    Delivery and Newborn Details
                                  </h1>
                                  <br></br>
                                </div>
                              </div>
                              <RadioField accent="pink"
                                label="Delivery Outcome"
                                name="delivery_outcome"
                                value={form.delivery_outcome}
                                className="col-span-12 lg:col-span-5"
                                onChange={(e) =>
                                  setForm({
                                    ...form,
                                    delivery_outcome: e.target.value,
                                  })
                                }
                                options={[
                                  { value: "FT", label: "full term" },
                                  { value: "PT", label: "pre term" },
                                  {
                                    value: "FD",
                                    label: "fetal death",
                                  },
                                  {
                                    value: "AB",
                                    label: "abortion/miscarriage",
                                  },
                                ]}
                              />
                              <RadioField accent="pink"
                                label="Delivery type"
                                name="delivery_type"
                                value={form.delivery_type}
                                className="col-span-12 lg:col-span-5"
                                onChange={(e) =>
                                  setForm({ ...form, delivery_type: e.target.value })
                                }
                                options={[
                                  {
                                    value: "CS",
                                    label: "cesarean section",
                                  },
                                  {
                                    value: "VD",
                                    label: "vaginal delivery",
                                  },
                                  {
                                    value: "CVCD",
                                    label: "combined vaginal cesarean",
                                  },
                                ]}
                              />
                            </div>

                            <div className="col-span-12 flex flex-col gap-2"></div>
                            <div className="grid grid-cols-12 gap-4">
                              <Field
                                label="Date Of Delivery"
                                max={todayISO}
                                type="date"
                                className="col-span-12 sm:col-span-6 lg:col-span-3 text-base"
                                name="date_of_delivery"
                                min={dateMin("date_of_delivery")}
                                value={form.date_of_delivery}
                                onChange={handleChange}
                              />

                              <Field
                                label="Time of Delivery"
                                type="time"
                                className="col-span-12 sm:col-span-6 lg:col-span-3"
                                name="time_of_delivery"
                                value={form.time_of_delivery}
                                onChange={handleChange}
                              />

                              <SelectField
                                label="Sex"
                                className="col-span-6 sm:col-span-2 lg:col-span-1"
                                name="newborn_sex"
                                value={form.newborn_sex}
                                onChange={handleChange}
                                options={[
                                  { value: "M", label: "Male" },
                                  { value: "F", label: "Female" },
                                ]}
                              />

                              <Field
                                label="Weight"
                                placeholder="g"
                                onKeyDown={blockNonDigitKeys}
                                type="number"
                                className="col-span-6 sm:col-span-5 lg:col-span-2"
                                name="newborn_weight_g"
                                onBlur={handleBlur}
                                error={errorFor("newborn_weight_g")}
                                value={form.newborn_weight_g}
                                onChange={handleChange}
                              />

                              <Field
                                label="Birth Weight"
                                className="col-span-12 sm:col-span-5 lg:col-span-2"
                                name="birth_weight_category"
                                disabled
                                value={calculatedBirthWeight}
                                readOnly
                              />

                              <SelectField
                                label="Place of Delivery"
                                className="col-span-12 sm:col-span-6 lg:col-span-3"
                                name="place_of_delivery"
                                value={form.place_of_delivery}
                                onChange={(e) =>
                                  setForm({
                                    ...form,
                                    place_of_delivery: e.target.value,
                                    facility_type: "",
                                  })
                                }
                                options={[
                                  {
                                    value: "Health Facility",
                                    label: "Health Facility",
                                  },
                                  {
                                    value: "Non-health Facility",
                                    label: "Non-health Facility",
                                  },
                                ]}
                              />

                              <SelectField
                                label={
                                  form.place_of_delivery === "Non-health Facility"
                                    ? "Non-health Facility Type"
                                    : "Facility Type"
                                }
                                className={`col-span-12 sm:col-span-6 lg:col-span-3 transition-opacity ${!form.place_of_delivery
                                  ? "pointer-events-none select-none opacity-65"
                                  : ""
                                  }`}
                                name="facility_type"
                                value={form.facility_type}
                                disabled={!form.place_of_delivery}
                                onChange={handleChange}
                                options={
                                  form.place_of_delivery === "Non-health Facility"
                                    ? [
                                      {
                                        value: "1 - Home",
                                        label: "1 - Home",
                                      },
                                      {
                                        value:
                                          "2 - Others (including emergency transport)",
                                        label:
                                          "2 - Others (including emergency transport)",
                                      },
                                    ]
                                    : [
                                      {
                                        value: "1 - Public",
                                        label: "1 - Public",
                                      },
                                      {
                                        value: "2 - Private",
                                        label: "2 - Private",
                                      },
                                    ]
                                }
                              />

                              <SelectField
                                label="Birth Attendant"
                                className="col-span-12 sm:col-span-6 lg:col-span-3"
                                name="birth_attendant"
                                value={form.birth_attendant}
                                onChange={(e) =>
                                  setForm({
                                    ...form,
                                    birth_attendant: e.target.value,
                                    other_birth_attendant:
                                      e.target.value === "O"
                                        ? form.other_birth_attendant
                                        : "",
                                  })
                                }
                                options={[
                                  { value: "MD", label: "MD - Doctor" },
                                  { value: "RN", label: "RN - Nurse" },
                                  { value: "MW", label: "MW - Midwife" },
                                  { value: "O", label: "O - Others" },
                                ]}
                              />
                              <Field
                                label="Other birth attendant"
                                className={`col-span-12 sm:col-span-6 lg:col-span-3 transition-opacity ${form.birth_attendant !== "O" ? "pointer-events-none select-none opacity-65" : ""}`}
                                name="other_birth_attendant"
                                value={form.other_birth_attendant}
                                disabled={form.birth_attendant !== "O"}
                                onChange={handleChange}
                                onBlur={handleBlur}
                              />
                            </div>
                            <Field
                              label="REMARKS/ACTION TAKEN"
                              className="col-span-12"
                              name="delivery_remarks"
                              onBlur={handleBlur}
                              error={errorFor("delivery_remarks")}
                              value={form.delivery_remarks}
                              onChange={handleChange}
                            />
                          </div>
                        </div>
                      )}
                      {p.id === 6 && (
                        <div className="space-y-4">
                          <div className="grid grid-cols-12 gap-4 bg-[#f2f3fa] rounded-md py-2 px-3 lg:text-nowrap uppercase">
                            <div className="col-span-12 flex flex-col gap-2">
                              <div className="flex items-center gap-2 pb-1.5 border-b border-slate-300">
                                <ClipboardPlus className="h-6 w-6 shrink-0 text-pink-600" />
                                <h1 className="normal-case text-base font-bold tracking-wide text-slate-800">
                                  Postnatal Check-Up with BP Measurement
                                </h1>
                              </div>
                            </div>
                            <Field
                              label="Visit 1 (within 24hrs)"
                              max={todayISO}
                              type="date"
                              className="col-span-6 lg:col-span-3 text-base"
                              name="postpartum_visit1_date"
                              min={dateMin("postpartum_visit1_date")}
                              value={form.postpartum_visit1_date}
                              onChange={handleChange}
                            />
                            <div className="col-span-6 lg:col-span-2 flex items-end gap-1">
                              <Field
                                label="Systolic"
                                placeholder="mmHg"
                                className="w-full min-w-0"
                                name="postpartum_visit1_systolic"
                                onBlur={handleBlur}
                                error={errorFor("postpartum_visit1_systolic")}
                                value={form.postpartum_visit1_systolic}
                                onChange={handleChange}
                                onKeyDown={blockNonDigitKeys}
                                type="number"
                                min="1"
                                step="1"
                              />
                              <span className="h-10 flex items-center text-lg font-semibold text-slate-600 select-none">
                                /
                              </span>
                              <Field
                                label="Diastolic"
                                placeholder="mmHg"
                                className="w-full min-w-0"
                                name="postpartum_visit1_diastolic"
                                onBlur={handleBlur}
                                error={errorFor("postpartum_visit1_diastolic")}
                                value={form.postpartum_visit1_diastolic}
                                onChange={handleChange}
                                onKeyDown={blockNonDigitKeys}
                                type="number"
                                min="1"
                                step="1"
                              />
                            </div>

                            <Field
                              label="Visit 2 (on day 3)"
                              max={todayISO}
                              type="date"
                              className="col-span-6 lg:col-span-3 text-base"
                              name="postpartum_visit2_date"
                              min={dateMin("postpartum_visit2_date")}
                              value={form.postpartum_visit2_date}
                              onChange={handleChange}
                            />

                            <div className="col-span-6 lg:col-span-2 flex items-end gap-1">
                              <Field
                                label="Systolic"
                                placeholder="mmHg"
                                className="w-full min-w-0"
                                name="postpartum_visit2_systolic"
                                onBlur={handleBlur}
                                error={errorFor("postpartum_visit2_systolic")}
                                value={form.postpartum_visit2_systolic}
                                onChange={handleChange}
                                onKeyDown={blockNonDigitKeys}
                                type="number"
                                min="1"
                                step="1"
                              />
                              <span className="h-10 flex items-center text-lg font-semibold text-slate-600 select-none">
                                /
                              </span>
                              <Field
                                label="Diastolic"
                                placeholder="mmHg"
                                className="w-full min-w-0"
                                name="postpartum_visit2_diastolic"
                                onBlur={handleBlur}
                                error={errorFor("postpartum_visit2_diastolic")}
                                value={form.postpartum_visit2_diastolic}
                                onChange={handleChange}
                                onKeyDown={blockNonDigitKeys}
                                type="number"
                                min="1"
                                step="1"
                              />
                            </div>

                            <Field
                              label="Visit 3 (b/w 7-14 days)"
                              max={todayISO}
                              type="date"
                              className="col-span-6 lg:col-span-3 text-base"
                              name="postpartum_visit3_date"
                              min={dateMin("postpartum_visit3_date")}
                              value={form.postpartum_visit3_date}
                              onChange={handleChange}
                            />
                            <div className="col-span-6 lg:col-span-2 flex items-end gap-1">
                              <Field
                                label="Systolic"
                                placeholder="mmHg"
                                className="w-full min-w-0"
                                name="postpartum_visit3_systolic"
                                onBlur={handleBlur}
                                error={errorFor("postpartum_visit3_systolic")}
                                value={form.postpartum_visit3_systolic}
                                onChange={handleChange}
                                onKeyDown={blockNonDigitKeys}
                                type="number"
                                min="1"
                                step="1"
                              />
                              <span className="h-10 flex items-center text-lg font-semibold text-slate-600 select-none">
                                /
                              </span>
                              <Field
                                label="Diastolic"
                                placeholder="mmHg"
                                className="w-full min-w-0"
                                name="postpartum_visit3_diastolic"
                                onBlur={handleBlur}
                                error={errorFor("postpartum_visit3_diastolic")}
                                value={form.postpartum_visit3_diastolic}
                                onChange={handleChange}
                                onKeyDown={blockNonDigitKeys}
                                type="number"
                                min="1"
                                step="1"
                              />
                            </div>

                            <Field
                              label="Visit 4 (6 weeks after birth)"
                              max={todayISO}
                              type="date"
                              className="col-span-6 lg:col-span-3 text-base"
                              name="postpartum_visit4_date"
                              min={dateMin("postpartum_visit4_date")}
                              value={form.postpartum_visit4_date}
                              onChange={handleChange}
                            />
                            <div className="col-span-6 lg:col-span-2 flex items-end gap-1">
                              <Field
                                label="Systolic"
                                placeholder="mmHg"
                                className="w-full min-w-0"
                                name="postpartum_visit4_systolic"
                                onBlur={handleBlur}
                                error={errorFor("postpartum_visit4_systolic")}
                                value={form.postpartum_visit4_systolic}
                                onChange={handleChange}
                                onKeyDown={blockNonDigitKeys}
                                type="number"
                                min="1"
                                step="1"
                              />
                              <span className="h-10 flex items-center text-lg font-semibold text-slate-600 select-none">
                                /
                              </span>
                              <Field
                                label="Diastolic"
                                placeholder="mmHg"
                                className="w-full min-w-0"
                                name="postpartum_visit4_diastolic"
                                onBlur={handleBlur}
                                error={errorFor("postpartum_visit4_diastolic")}
                                value={form.postpartum_visit4_diastolic}
                                onChange={handleChange}
                                onKeyDown={blockNonDigitKeys}
                                type="number"
                                min="1"
                                step="1"
                              />
                            </div>
                          </div>
                          <div className="bg-[#f2f3fa] rounded-md py-2 px-3 text-xs font-medium uppercase space-y-2">
                            <div className="grid grid-cols-12 md:grid-cols-12 gap-4 divide-x divide-gray-300">
                              <RadioField accent="pink"
                                label="COMPLETED 4PNC? (from visits)"
                                name="postpartum_completed_4pnc"
                                value={postpartumCompleted4pnc}
                                disabled
                                className="col-span-6 lg:col-span-5"
                                options={[
                                  { value: "yes", label: "yes" },
                                  { value: "no", label: "No" },
                                ]}
                              />
                              <RadioField accent="pink"
                                label="with elevated BP? (from readings)"
                                name="postpartum_with_elevated_bp"
                                value={postpartumElevatedBp}
                                disabled
                                className="col-span-6 lg:col-span-5"
                                options={[
                                  { value: "yes", label: "yes" },
                                  { value: "no", label: "No" },
                                ]}
                              />
                              <RadioField accent="pink"
                                label="HIGH BP & REFERRED?"
                                name="postpartum_high_bp_referred"
                                value={form.postpartum_high_bp_referred}
                                className="col-span-6 lg:col-span-5"
                                onChange={(e) => {
                                  setForm({
                                    ...form,
                                    postpartum_high_bp_referred: e.target.value,
                                    postpartum_date_referred:
                                      e.target.value === "yes" ? form.postpartum_date_referred : "",
                                  });
                                }}
                                options={[
                                  { value: "yes", label: "yes" },
                                  { value: "no", label: "No" },
                                ]}
                              />
                              <Field
                                label="Date referred"
                                max={todayISO}
                                type="date"
                                className={`grid grid-rows-[1fr_auto] grid-cols-1 col-span-6 lg:col-span-3 text-base transition-opacity ${form.postpartum_high_bp_referred !== "yes" ? "pointer-events-none select-none opacity-65" : ""}`}
                                name="postpartum_date_referred"
                                min={dateMin("postpartum_date_referred")}
                                value={form.postpartum_date_referred}
                                disabled={form.postpartum_high_bp_referred !== "yes"}
                                onChange={handleChange}
                              />
                              <RadioField accent="pink"
                                label="WITH DANGER SIGNS?"
                                name="postpartum_with_danger_signs"
                                value={form.postpartum_with_danger_signs}
                                className="col-span-6 lg:col-span-5"
                                onChange={(e) =>
                                  setForm({
                                    ...form,
                                    postpartum_with_danger_signs: e.target.value,
                                    postpartum_specify_danger_sign:
                                      e.target.value === "yes"
                                        ? form.postpartum_specify_danger_sign
                                        : "",
                                  })
                                }
                                options={[
                                  { value: "yes", label: "yes" },
                                  { value: "no", label: "No" },
                                ]}
                              />
                              {renderDangerSigns(
                                "postpartum_specify_danger_sign",
                                form.postpartum_with_danger_signs === "yes",
                                "col-span-6 lg:col-span-3",
                              )}
                              <RadioField accent="pink"
                                label="Residency Status"
                                name="postpartum_residency_status"
                                value={form.postpartum_residency_status}
                                className="col-span-12 lg:col-span-5"
                                onChange={(e) =>
                                  setForm({
                                    ...form,
                                    postpartum_residency_status: e.target.value,
                                    postpartum_residency_date:
                                      isTransferStatus(e.target.value)
                                        ? form.postpartum_residency_date
                                        : "",
                                  })
                                }
                                options={[
                                  {
                                    value: "A",
                                    label: "Resident",
                                  },
                                  {
                                    value: "B",
                                    label: "Trans-In",
                                  },
                                  {
                                    value: "C",
                                    label: "Trans-Out",
                                  },
                                ]}
                              />
                              <Field
                                label="Date"
                                max={todayISO}
                                type="date"
                                className={`col-span-12 lg:col-span-3 text-base transition-opacity ${!isTransferStatus(form.postpartum_residency_status) ? "pointer-events-none select-none opacity-65" : ""}`}
                                name="postpartum_residency_date"
                                min={dateMin("postpartum_residency_date")}
                                value={form.postpartum_residency_date}
                                disabled={!isTransferStatus(form.postpartum_residency_status)}
                                onChange={handleChange}
                              />
                            </div>
                            <br></br>

                            <div className="col-span-12 flex flex-col gap-2">
                              <div className="flex items-center gap-2 pb-1.5 border-b border-slate-300">
                                <PillBottle className="h-6 w-6 shrink-0 text-pink-600" />
                                <h1 className="normal-case text-base font-bold tracking-wide text-slate-800">
                                  Iron with Folic Acid (IFA)
                                </h1>
                                <hr className="border-t border-gray-400" />
                              </div>
                            </div>
                            <div className="grid grid-cols-12 gap-4">
                              <Field
                                label="tabs"
                                placeholder="No."
                                className="col-span-3 lg:col-span-1 text-base "
                                name="postpartum_ifa_visit1_tabs"
                                value={form.postpartum_ifa_visit1_tabs}
                                onChange={handleChange}
                                onKeyDown={blockNonDigitKeys}
                                error={positiveError(form.postpartum_ifa_visit1_tabs)}
                                type="number"
                                min="1"
                                step="1"
                              />
                              <Field
                                label="Visit 1"
                                max={todayISO}
                                type="date"
                                className="col-span-8 lg:col-span-3 text-base"
                                name="postpartum_ifa_visit1_date"
                                min={dateMin("postpartum_ifa_visit1_date")}
                                value={form.postpartum_ifa_visit1_date}
                                onChange={handleChange}
                              />
                              <Field
                                label="tabs"
                                placeholder="No."
                                className="col-span-3 lg:col-span-1 text-base"
                                name="postpartum_ifa_visit2_tabs"
                                value={form.postpartum_ifa_visit2_tabs}
                                onChange={handleChange}
                                onKeyDown={blockNonDigitKeys}
                                error={positiveError(form.postpartum_ifa_visit2_tabs)}
                                type="number"
                                min="1"
                                step="1"
                              />
                              <Field
                                label="Visit 2"
                                max={todayISO}
                                type="date"
                                className="col-span-8 lg:col-span-3 text-base"
                                name="postpartum_ifa_visit2_date"
                                min={dateMin("postpartum_ifa_visit2_date")}
                                value={form.postpartum_ifa_visit2_date}
                                onChange={handleChange}
                              />
                              <Field
                                label="tabs"
                                placeholder="No."
                                className="col-span-3 lg:col-span-1 text-base"
                                name="postpartum_ifa_visit3_tabs"
                                value={form.postpartum_ifa_visit3_tabs}
                                onChange={handleChange}
                                onKeyDown={blockNonDigitKeys}
                                error={positiveError(form.postpartum_ifa_visit3_tabs)}
                                type="number"
                                min="1"
                                step="1"
                              />
                              <Field
                                label="Visit 3"
                                max={todayISO}
                                type="date"
                                className="col-span-8 lg:col-span-3 text-base"
                                name="postpartum_ifa_visit3_date"
                                min={dateMin("postpartum_ifa_visit3_date")}
                                value={form.postpartum_ifa_visit3_date}
                                onChange={handleChange}
                              />
                              <RadioField accent="pink"
                                label="ifa completed?"
                                name="postpartum_ifa_completed"
                                value={form.postpartum_ifa_completed}
                                className="col-span-12 lg:col-span-5"
                                onChange={(e) => {
                                  const val = e.target.value;
                                  setForm({
                                    ...form,
                                    postpartum_ifa_completed: val,
                                    postpartum_ifa_date_completed:
                                      val === "yes"
                                        ? form.postpartum_ifa_date_completed
                                        : "",
                                  });
                                }}
                                options={[
                                  { value: "yes", label: "yes" },
                                  { value: "no", label: "No" },
                                ]}
                              />{" "}
                              <Field
                                label="If yes, Date completed"
                                max={todayISO}
                                type="date"
                                className="col-span-12 lg:col-span-3 text-base"
                                name="postpartum_ifa_date_completed"
                                min={dateMin("postpartum_ifa_date_completed")}
                                value={form.postpartum_ifa_date_completed}
                                disabled={form.postpartum_ifa_completed !== "yes"}
                                onChange={handleChange}
                              />
                              <RadioField accent="pink"
                                label="Completed 200,000 I.U of Vitamin A Supplementation?"
                                name="vitamin_a_completed"
                                value={form.vitamin_a_completed}
                                className="col-span-12 lg:col-span-5"
                                onChange={(e) => {
                                  const val = e.target.value;
                                  setForm({
                                    ...form,
                                    vitamin_a_completed: val,
                                    vitamin_a_date_completed:
                                      val === "yes"
                                        ? form.vitamin_a_date_completed
                                        : "",
                                  });
                                }}
                                options={[
                                  { value: "yes", label: "yes" },
                                  { value: "no", label: "No" },
                                ]}
                              />{" "}
                              <Field
                                label="If yes, Date completed"
                                max={todayISO}
                                type="date"
                                className="col-span-12 lg:col-span-3 text-base"
                                name="vitamin_a_date_completed"
                                min={dateMin("vitamin_a_date_completed")}
                                value={form.vitamin_a_date_completed}
                                disabled={form.vitamin_a_completed !== "yes"}
                                onChange={handleChange}
                              />
                            </div>
                            <Field
                              label="REMARKS/ACTION TAKEN"
                              className="col-span-12"
                              name="postpartum_remarks"
                              onBlur={handleBlur}
                              error={errorFor("postpartum_remarks")}
                              value={form.postpartum_remarks}
                              onChange={handleChange}
                            />
                          </div>
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              </article>
            );
          })}
        </section>

        <footer className="flex flex-col-reverse gap-3 border-t border-[#e2ded2] px-4 py-3 sm:flex-row sm:items-center sm:justify-between sm:px-6 sm:py-4">
          <button
            className="w-full rounded-lg border bg-pink-500 px-4 py-2 text-sm font-medium text-white hover:bg-pink-700 disabled:cursor-not-allowed disabled:opacity-60 sm:w-auto"
            onClick={() => loadAll()}
            disabled={isSaving}
          >
            Discard changes
          </button>
          <div className="flex w-full gap-3 sm:w-auto">
            <button
              type="button"
              onClick={handleSaveEntry}
              disabled={isSaving}
              className="w-full rounded-lg bg-pink-500 px-4 py-2 text-sm font-medium text-white hover:bg-pink-700 disabled:cursor-not-allowed disabled:opacity-60 sm:w-auto"
            >
              {isSaving ? "Saving..." : "Save entry"}
            </button>
          </div>
        </footer>
      </div>
    </div>
    </LockedFieldsProvider>
  );
}

// useParams() reads the URL at request time, so Next.js requires it to sit under a
// Suspense boundary. The page exports this wrapper; the form itself lives in EditPatientMaternalCareForm.
export default function EditPatientMaternalCare() {
  return (
    <Suspense
      fallback={
        <div className="fixed inset-x-0 bottom-0 top-[48px] flex items-center justify-center bg-gradient-to-t from-pink-200 to-white p-6">
          <div className="rounded-2xl border border-black bg-white p-6 text-center text-sm">
            <p>Loading Maternal Care record...</p>
          </div>
        </div>
      }
    >
      <EditPatientMaternalCareForm />
    </Suspense>
  );
}
