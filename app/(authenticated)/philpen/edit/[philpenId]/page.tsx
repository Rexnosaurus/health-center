"use client";
import React, { Suspense, useEffect, useMemo, useRef, useState, useSyncExternalStore } from "react";
import { createClient } from "@/lib/supabase/client";
import { useParams } from "next/navigation";
import { revealField, Field, SelectField, RadioField, FieldGroup, DependentGroup, ComputedField } from "@/components/forms/form-fields";
import { bslFormValues, bslRowsFromForm, bslSignature } from "@/lib/forms/philpen-shared";
import BannerCard from "@/components/layout/banner-card";
import {
    FileUser,
    FileExclamationPoint,
    HeartPulse,
    Cross,
    Cigarette,
    CookingPot,
    Groceries,
    FlaskConical,
    ClipboardPenLine,
} from "lucide-react";

const supabase = createClient();

const PARTS = [
    {
        id: 1,
        title: "Patient header",
        heading: "Client information",
        hint: "No., name, address, birth date, sex",
        icon: FileUser,
    },
    {
        id: 2,
        title: "PhilPEN risk assessment",
        heading: "PhilPEN risk assessment",
        hint: "Risk factors, BP, BMI",
        icon: FileExclamationPoint,
    },
];


const YES_NO = [
    { value: "yes", label: "Yes" },
    { value: "no", label: "No" },
];

// Reserves two lines for a radio label (from sm up, where fields share a row) and sits the
// text on the bottom, so pills start at the same height whether the label wraps or not.
const TWO_LINE_LABEL = "sm:flex sm:min-h-[2.5rem] sm:items-end";

const YES_NO_UNSURE = [...YES_NO, { value: "dont_know", label: "I don't know" }];

// Common name suffixes. A dropdown (rather than free text) so nothing else can be typed in.
const SUFFIX_OPTIONS = [
    { value: "", label: "None" },
    { value: "Jr.", label: "Jr." },
    { value: "Sr.", label: "Sr." },
    { value: "II", label: "II" },
    { value: "III", label: "III" },
    { value: "IV", label: "IV" },
    { value: "V", label: "V" },
];

// Earliest date any date field accepts (typed years like 0002 are clamped up to this on blur).
const MIN_DATE = "1900-01-01";

// Values are what gets stored, so they are unchanged; only the labels were tidied.
const MONTH_OPTIONS = [
    { value: "Jan", label: "January" },
    { value: "Feb", label: "February" },
    { value: "March", label: "March" },
    { value: "Apr", label: "April" },
    { value: "May", label: "May" },
    { value: "June", label: "June" },
    { value: "July", label: "July" },
    { value: "Aug", label: "August" },
    { value: "Sep", label: "September" },
    { value: "Oct", label: "October" },
    { value: "Nov", label: "November" },
    { value: "Dec", label: "December" },
];

const EMPTY_FIELDS = {
    // Client information
    assessment_date: "", // filled with today (Manila) once mounted, and again on reset
    patient_no: "",
    last_name: "",
    first_name: "",
    middle_name: "",
    suffix: "",
    address: "",
    birth_date: "",
    sex: "",
    height_cm: "",
    weight_kg: "",
    contact_number: "",
    patient_id: "",

    // Medical history
    hxheartattack: "",
    hxheartattackfamily: "",
    hypertension: "",
    onmeds_hypertension: "",
    diabetes: "",
    onmeds_diabetes: "",
    high_cholesterol: "",
    onmeds_cholesterol: "",
    bp1streading: "",
    bp2ndreading: "",

    // Lifestyle
    currentsmoker: "",
    durationsmoking: "",
    formersmoker: "",
    nicotine_type: "",
    heavy_alcohol: "",
    exercise: "",
    freqex: "",
    balanced_diet: "",
    sleeps_6_hours: "",

    //Screening
    htn_status: "",
    htn_dx_date1: "", // 1st reading: date of diagnosis
    htn_sys1: "", // 1st reading: systolic
    htn_dia1: "", // 1st reading: diastolic
    htn_dx_date2: "", // 2nd reading (Newly Diagnosed only)
    htn_sys2: "",
    htn_dia2: "",

    bs_unit: "", // shared by both readings
    bs1_type: "",
    bs1_value: "",
    bs2_type: "",
    bs2_value: "",
    bs_symptoms: "",


}

/* ------------------------------------------------------------------ */
/* Input validation helpers                                            */
/* ------------------------------------------------------------------ */

type Sanitized = { value: string; notice?: string };
type Check = { message: string; soft?: boolean } | null;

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

// Digits only, and the number has to begin 09: a first digit other than 0, or a second
// digit other than 9, is simply not accepted.
const sanitizeContact = (raw: string): Sanitized => {
    const digits = raw.replace(/\D/g, "");
    let value = "";
    for (const d of digits) {
        if (value.length === 0 && d !== "0") continue;
        if (value.length === 1 && d !== "9") continue;
        value += d;
    }
    value = value.slice(0, 11);
    if (digits !== raw) return { value, notice: "Digits only (0-9)." };
    if (value !== digits) {
        return {
            value,
            notice: digits.length > 11 ? "Exactly 11 digits." : "Must start with 09.",
        };
    }
    return { value };
};

const sanitizeHeight = (raw: string): Sanitized => {
    const digits = raw.replace(/\D/g, "");
    const value = digits.replace(/^0+/, "").slice(0, 3);
    if (digits !== raw) return { value, notice: "Numbers only (no negative values or symbols)." };
    return { value };
};

const sanitizeWeight = (raw: string): Sanitized => {
    const cleaned = raw.replace(/[^\d.]/g, "");
    const [intPart, ...rest] = cleaned.split(".");
    const int = intPart.replace(/^0+(?=\d)/, "").slice(0, 3);
    const value = rest.length ? `${int}.${rest.join("").slice(0, 1)}` : int;
    if (cleaned !== raw) return { value, notice: "Numbers only (no negative values or letters)." };
    return { value };
};

// Whole, non-negative numbers (BP readings): digits only, no leading zeros, at most 3 digits.
const sanitizeWholeNumber = (raw: string, maxLength = 3): Sanitized => ({
    value: raw.replace(/[.,].*$/, "").replace(/\D/g, "").replace(/^0+(?=\d)/, "").slice(0, maxLength),
});

// Non-negative decimals (blood sugar): digits and at most one ".", up to 3 whole and 2 decimal digits.
const sanitizeDecimal = (raw: string): Sanitized => {
    const [intPart, ...rest] = raw.replace(/[^\d.]/g, "").split(".");
    const int = intPart.replace(/^0+(?=\d)/, "").slice(0, 3) || (rest.length ? "0" : "");
    return { value: rest.length ? `${int}.${rest.join("").slice(0, 2)}` : int };
};

// Digital-device BP is typed as "systolic/diastolic" (e.g. 120/80): digits and a single
// slash only. A 4th digit typed after the systolic rolls over into the diastolic.
const sanitizeBP = (raw: string): Sanitized => {
    const [sysRaw, ...rest] = raw.replace(/[^\d/]/g, "").split("/");
    let sys = sysRaw.replace(/^0+(?=\d)/, "");
    let dia = rest.join("");
    let slash = rest.length > 0;
    if (sys.length > 3) {
        dia = sys.slice(3) + dia;
        sys = sys.slice(0, 3);
        slash = true;
    }
    dia = dia.replace(/^0+(?=\d)/, "").slice(0, 3);
    const value = sys === "" ? "" : slash ? `${sys}/${dia}` : sys;
    if (/[^\d/]/.test(raw)) return { value, notice: "Digits and a slash only, e.g. 120/80." };
    return { value };
};

const SANITIZERS: Record<string, (raw: string) => Sanitized> = {
    bp1streading: sanitizeBP,
    bp2ndreading: sanitizeBP,
    last_name: sanitizeName,
    first_name: sanitizeName,
    middle_name: sanitizeName,
    address: sanitizeAddress,
    contact_number: sanitizeContact,
    height_cm: sanitizeHeight,
    weight_kg: sanitizeWeight,
    htn_sys1: sanitizeWholeNumber,
    htn_dia1: sanitizeWholeNumber,
    htn_sys2: sanitizeWholeNumber,
    htn_dia2: sanitizeWholeNumber,
    bs1_value: sanitizeDecimal,
    bs2_value: sanitizeDecimal,
};

// Free-text fields get their leading/trailing spaces trimmed when the user leaves them.
const TRIM_ON_BLUR = new Set<string>(["last_name", "first_name", "middle_name", "address"]);

// Rule checks on the current value. `soft` errors only show once the user
// leaves the field, because the value may still be on its way to being valid
// (e.g. typing "1" on the way to "150").
const BLOOD_SUGAR_RANGE: Record<string, { min: number; max: number; unit: string }> = {
    "mg/dL": { min: 20, max: 600, unit: "mg/dL" },
    "mmol/L": { min: 1, max: 33, unit: "mmol/L" },
    HbA1c: { min: 3, max: 20, unit: "%" },
};

function checkField(name: string, v: string, ctx?: Record<string, string>): Check {
    if (!v) return null;
    switch (name) {
        case "last_name":
            return checkName(v, "Last name");
        case "first_name":
            return checkName(v, "First name");
        case "middle_name":
            return checkName(v, "Middle name");
        case "address":
            return checkAddress(v);
        case "contact_number":
            if (!"09".startsWith(v.slice(0, 2))) return { message: "Contact number must start with 09." };
            if (v.length < 11) return { message: "Contact number must be exactly 11 digits.", soft: true };
            return null;
        case "height_cm": {
            const n = Number(v);
            if (n > 270) return { message: "Height must be between 81 and 270 cm." };
            if (n < 81) return { message: "Height must be between 81 and 270 cm.", soft: true };
            return null;
        }
        case "weight_kg": {
            const n = Number(v);
            if (Number.isNaN(n)) return { message: "Enter a valid number.", soft: true };
            if (n > 300) return { message: "Weight must be between 30 and 300 kg." };
            if (n <= 30) return { message: "Weight must be above 30 kg.", soft: true };
            return null;
        }
        case "htn_sys1":
        case "htn_sys2": {
            const n = Number(v);
            if (n > 300) return { message: "Must be 50 to 300 mmHg." };
            if (n < 50) return { message: "Must be 50 to 300 mmHg.", soft: true };
            return null;
        }
        case "htn_dia1":
        case "htn_dia2": {
            const n = Number(v);
            if (n > 200) return { message: "Must be 30 to 200 mmHg." };
            if (n < 30) return { message: "Must be 30 to 200 mmHg.", soft: true };
            const sys = Number(ctx?.[name.replace("dia", "sys")]);
            if (sys && n >= sys) return { message: "Must be lower than systolic.", soft: true };
            return null;
        }
        case "bp1streading":
        case "bp2ndreading": {
            const m = /^(\d{1,3})\/(\d{1,3})$/.exec(v);
            if (!m) return { message: "Enter as systolic/diastolic, e.g. 120/80.", soft: true };
            const sys = Number(m[1]);
            const dia = Number(m[2]);
            if (sys < 50 || sys > 300) return { message: "Systolic must be 50 to 300 mmHg.", soft: true };
            if (dia < 30 || dia > 200) return { message: "Diastolic must be 30 to 200 mmHg.", soft: true };
            if (dia >= sys) return { message: "Diastolic must be lower than systolic.", soft: true };
            return null;
        }
        // Readings are taken in order, so the 2nd one can't be dated before the 1st.
        case "htn_dx_date1":
            if (ctx?.htn_status === "Newly Diagnosed" && ctx.htn_dx_date2 && ctx.htn_dx_date2 < v)
                return { message: "Can't be later than the 2nd reading." };
            return null;
        case "htn_dx_date2":
            if (ctx?.htn_status === "Newly Diagnosed" && ctx.htn_dx_date1 && v < ctx.htn_dx_date1)
                return { message: "Can't be earlier than the 1st reading." };
            return null;
        case "bs1_value":
        case "bs2_value": {
            const range = ctx?.bs_unit ? BLOOD_SUGAR_RANGE[ctx.bs_unit] : undefined;
            if (!range) return null;
            const n = Number(v);
            if (Number.isNaN(n)) return { message: "Enter a valid number.", soft: true };
            const message = `Must be ${range.min} to ${range.max} ${range.unit}.`;
            if (n > range.max) return { message };
            if (n < range.min) return { message, soft: true };
            return null;
        }
    }
    return null;
}

const CHECKED_FIELDS = [
    // Patient details are read-only on this page, so only the assessment itself is checked.
    "height_cm",
    "weight_kg",
    "htn_sys1",
    "htn_dia1",
    "htn_sys2",
    "htn_dia2",
    "htn_dx_date1",
    "htn_dx_date2",
    "bp1streading",
    "bp2ndreading",
    "bs1_value",
    "bs2_value",
] as const;

/* ------------------------------------------------------------------ */
/* Screening: auto-calculated results                                  */
/* ------------------------------------------------------------------ */

// Hypertension: Result is 1 (Positive) when systolic > 140 mmHg and/or
// diastolic > 90 mmHg, otherwise 0 (Negative).
const HTN_CUTOFF = { systolic: 140, diastolic: 90 };

// Diabetes criteria (positive when a reading is at or above its cutoff):
//   - Fasting blood sugar >= 126 mg/dL (7.0 mmol/L), fasting of 8-14 hours, OR
//   - Random blood sugar >= 200 mg/dL (11.1 mmol/L) WITH classic symptoms of diabetes, OR
//   - HbA1c >= 6.5%
const BLOOD_SUGAR_CUTOFF: Record<string, Record<string, number>> = {
    "mg/dL": { Fasting: 126, Random: 200 },
    "mmol/L": { Fasting: 7.0, Random: 11.1 },
};
const HBA1C_CUTOFF = 6.5;

const BLOOD_SUGAR_UNITS = [
    { value: "mg/dL", label: "mg/dL" },
    { value: "mmol/L", label: "mmol/L" },
    { value: "HbA1c", label: "HbA1c (%)" },
];

// Blood sugar units (as opposed to HbA1c) are the ones that have a Fasting/Random type
// and depend on the classic-symptoms question.
const isGlucoseUnit = (u: string) => u === "mg/dL" || u === "mmol/L";

const BLOOD_SUGAR_TYPES = [
    { value: "Fasting", label: "Fasting" },
    { value: "Random", label: "Random" },
];

const toNumber = (v: string) => {
    const n = parseFloat(v);
    return Number.isFinite(n) ? n : null;
};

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

// Moves a YYYY-MM-DD date by whole years (for the earliest allowed date of birth).
const shiftYearsISO = (iso: string | undefined, years: number) => {
    if (!iso) return undefined;
    const [y, m, d] = iso.split("-").map(Number);
    return new Date(Date.UTC(y + years, m - 1, d)).toISOString().slice(0, 10);
};

// Quantity inputs accept whole numbers only: strip "-", ".", "e", etc.
const digitsOnly = (v: string) => v.replace(/\D/g, "").replace(/^0+(?=\d)/, "").slice(0, 7);

// Stops the keys a number input would otherwise accept (negative sign, exponent, decimals).
const blockNonDigitKeys = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (["-", "+", "e", "E", ".", ","].includes(e.key)) e.preventDefault();
};

// Same, but decimals are allowed (blood sugar).
const blockNegativeKeys = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (["-", "+", "e", "E"].includes(e.key)) e.preventDefault();
};

// "Both" (facility + out of pocket) only when Out of Pocket has a non-zero value AND
// the share provided by the facility is 60% or more of the total (PBF + OOP).
const PBF_BOTH_THRESHOLD = 0.6;

function computePbfBoth(pbf: string, oop: string): "Both" | "" {
    const p = toNumber(pbf) ?? 0;
    const o = toNumber(oop) ?? 0;
    if (p < 0 || o <= 0) return "";
    return p / (p + o) >= PBF_BOTH_THRESHOLD ? "Both" : "";
}

// Average BP from the reading(s). Known Hypertensive has only the 1st reading, so that
// is the average. Newly Diagnosed averages both readings and stays empty until the
// 2nd is complete. Rounded to a whole number.
function computeHtnAverage(f: typeof EMPTY_FIELDS): { systolic: string; diastolic: string } {
    const empty = { systolic: "", diastolic: "" };
    const s1 = toNumber(f.htn_sys1);
    const d1 = toNumber(f.htn_dia1);
    if (s1 === null || d1 === null) return empty;

    if (f.htn_status === "Newly Diagnosed") {
        const s2 = toNumber(f.htn_sys2);
        const d2 = toNumber(f.htn_dia2);
        if (s2 === null || d2 === null) return empty;
        return {
            systolic: String(Math.round((s1 + s2) / 2)),
            diastolic: String(Math.round((d1 + d2) / 2)),
        };
    }
    return { systolic: String(Math.round(s1)), diastolic: String(Math.round(d1)) };
}

function computeHtnResult(f: typeof EMPTY_FIELDS): "1" | "0" | "" {
    const avg = computeHtnAverage(f);
    const sys = toNumber(avg.systolic);
    const dia = toNumber(avg.diastolic);

    // Either value over its cutoff is already positive ("and/or").
    if ((sys !== null && sys > HTN_CUTOFF.systolic) || (dia !== null && dia > HTN_CUTOFF.diastolic)) {
        return "1";
    }
    // Negative needs both values, since a missing one could still be over its cutoff.
    if (sys !== null && sys > 0 && dia !== null && dia > 0) return "0";
    return "";
}

// Positive/negative for one reading; null while it is incomplete (or, for a Random
// reading at/above the cutoff, while the classic-symptoms question is unanswered).
function diabReadingStatus(
    unit: string,
    type: string,
    valueStr: string,
    symptoms: string
): "pos" | "neg" | null {
    const value = toNumber(valueStr);
    if (!unit || value === null || value <= 0) return null;

    if (unit === "HbA1c") return value >= HBA1C_CUTOFF ? "pos" : "neg";

    const cutoff = BLOOD_SUGAR_CUTOFF[unit]?.[type];
    if (cutoff === undefined) return null;
    if (value < cutoff) return "neg";
    if (type === "Fasting") return "pos";

    // Random at/above cutoff only counts with classic symptoms of diabetes.
    if (symptoms === "yes") return "pos";
    if (symptoms === "no") return "neg";
    return null;
}

// The repeat reading is confirmatory: Result is 1 only when it agrees with a
// positive 1st reading. A negative 1st reading is 0. A positive 1st reading with
// no repeat yet stays empty (pending confirmation).
function computeDiabResult(f: typeof EMPTY_FIELDS): "1" | "0" | "" {
    const first = diabReadingStatus(f.bs_unit, f.bs1_type, f.bs1_value, f.bs_symptoms);
    if (first === null) return "";
    if (first === "neg") return "0";

    const repeat = diabReadingStatus(f.bs_unit, f.bs2_type, f.bs2_value, f.bs_symptoms);
    if (repeat === null) return "";
    return repeat === "pos" ? "1" : "0";
}

// Supabase errors are plain objects, not Error instances, so read .message from either.
const errorMessage = (e: unknown) =>
    e instanceof Error
        ? e.message
        : e && typeof e === "object" && "message" in e
          ? String((e as { message: unknown }).message)
          : "An unexpected database error occurred.";

const FIELD_LABELS: Partial<Record<keyof typeof EMPTY_FIELDS, string>> = {
    assessment_date: "Date of Assessment",
    last_name: "Last Name",
    first_name: "First Name",
    address: "Complete Address",
    birth_date: "Date of Birth",
    contact_number: "Contact Number",
    sex: "Sex",
    height_cm: "Height",
    weight_kg: "Weight",
    hxheartattack: "History of Heart Attack",
    hxheartattackfamily: "History of Heart Attack in First Degree Relative",
    hypertension: "Hypertension",
    onmeds_hypertension: "Hypertension Medication",
    diabetes: "Diabetes Mellitus",
    onmeds_diabetes: "Diabetes Medication",
    high_cholesterol: "High Cholesterol",
    onmeds_cholesterol: "High Cholesterol Medication",
    currentsmoker: "Current Smoker",
    durationsmoking: "Years of Smoking",
    formersmoker: "Previous Smoker",
    nicotine_type: "Type of Nicotine Product Consumed",
    heavy_alcohol: "Alcohol Intake",
    exercise: "Physical Exercise",
    freqex: "Exercise Frequency",
    balanced_diet: "Balanced Diet",
    sleeps_6_hours: "Sleep Over 6 Hours",
    bp1streading: "Blood Pressure 1st Reading (Digital Device)",
    bp2ndreading: "Blood Pressure 2nd Reading (Digital Device)",
    // Screening

    htn_status: "Hypertension Status",
    htn_dx_date1: "Hypertension 1st Reading: Date of Diagnosis",
    htn_sys1: "Hypertension 1st Reading: Systolic",
    htn_dia1: "Hypertension 1st Reading: Diastolic",
    htn_dx_date2: "Hypertension 2nd Reading: Date of Diagnosis",
    htn_sys2: "Hypertension 2nd Reading: Systolic",
    htn_dia2: "Hypertension 2nd Reading: Diastolic",
    bs_unit: "Blood Sugar Units",
    bs1_value: "Blood Sugar 1st Reading Value",
    bs1_type: "Blood Sugar 1st Reading Type",
    bs_symptoms: "Classic Symptoms of Diabetes",
    bs2_value: "Blood Sugar Confirmatory Repeat Value",
    bs2_type: "Blood Sugar Confirmatory Repeat Type",
};

// Fields that live in part 2 (risk assessment); everything else is part 1.
const PART_2_FIELDS = new Set<string>([
    "hxheartattack", "hxheartattackfamily", "hypertension", "onmeds_hypertension",
    "diabetes", "onmeds_diabetes", "high_cholesterol", "onmeds_cholesterol",
    "currentsmoker", "durationsmoking", "formersmoker", "nicotine_type", "heavy_alcohol",
    "exercise", "freqex", "balanced_diet", "sleeps_6_hours", "bp1streading", "bp2ndreading",
    // Screening lives in part 2 as well
    "htn_status", "htn_dx_date1", "htn_sys1", "htn_dia1",
    "htn_dx_date2", "htn_sys2", "htn_dia2", "bs_unit", "bs1_value", "bs1_type",
    "bs_symptoms", "bs2_value", "bs2_type",
]);

/* ------------------------------------------------------------------ */
/* One blood sugar reading: unit, Fasting/Random type, value           */
/* ------------------------------------------------------------------ */

function BloodSugarReading({
    n,
    label,
    form,
    onChange,
    onBlur,
    errorFor,
}: {
    n: 1 | 2;
    label: string;
    form: typeof EMPTY_FIELDS;
    onChange: (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => void;
    onBlur: (e: React.FocusEvent<HTMLInputElement>) => void;
    errorFor: (name: keyof typeof EMPTY_FIELDS) => string;
}) {
    const key = (suffix: string) => `bs${n}_${suffix}` as keyof typeof EMPTY_FIELDS;
    const unit = form.bs_unit;
    const value = form[key("value")];

    return (
        <FieldGroup label={label} wrap>
            <Field
                label="Value"
                aria-label={`Blood sugar value ${n}`}
                placeholder={unit === "HbA1c" ? "%" : unit || "Value"}
                className="flex-1 basis-28"
                name={key("value")}
                value={value}
                onChange={onChange}
                onBlur={onBlur}
                onKeyDown={blockNegativeKeys}
                error={positiveError(value) || errorFor(key("value"))}
                type="number"
                min="0"
                step="any"
            />
            {/* Shared: both readings always use the same unit. */}
            <SelectField
                label="Units"
                aria-label={`Blood sugar unit ${n}`}
                className="flex-1 basis-28"
                name="bs_unit"
                value={unit}
                onChange={onChange}
                options={BLOOD_SUGAR_UNITS}
            />
            {/* HbA1c has no fasting/random distinction. */}
            {unit !== "HbA1c" && (
                <SelectField
                    label="Type"
                    aria-label={`Blood sugar test type ${n}`}
                    className="flex-1 basis-28"
                    name={key("type")}
                    value={form[key("type")]}
                    onChange={onChange}
                    options={BLOOD_SUGAR_TYPES}
                />
            )}
        </FieldGroup>
    );
}

/* ------------------------------------------------------------------ */
/* Repeatable medication rows (one list per section)                   */
/* ------------------------------------------------------------------ */

// `year` is only set for rows loaded from the database, so edits keep the original date_given year.
type MedRow = { id: number; month: string; pbf: string; oop: string; year?: string };

const newMedRow = (id: number): MedRow => ({ id, month: "", pbf: "", oop: "" });

function MedicationRows({
    section,
    medLabel,
    rows,
    onChange,
    onAdd,
    onRemove,
}: {
    section: string;
    medLabel: string;
    rows: MedRow[];
    onChange: (id: number, patch: Partial<MedRow>) => void;
    onAdd: () => void;
    onRemove: (id: number) => void;
}) {
    const usedMonths = new Set(rows.map((r) => r.month).filter(Boolean));
    const allMonthsUsed = rows.length >= MONTH_OPTIONS.length;

     

    return (
        <div className="col-span-12 flex flex-col gap-4 pt-2">
            {rows.map((row, i) => (
                <div
                    key={row.id}
                    className="grid grid-cols-12 items-end gap-4 rounded-lg border border-slate-300 bg-white/60 p-3 sm:p-4"
                >
                    <div className="col-span-12 flex items-center justify-between">
                        <span className="normal-case text-sm font-semibold tracking-wide text-slate-700">
                            Medication {i + 1}
                        </span>
                        {i > 0 && (
                            <button
                                type="button"
                                onClick={() => onRemove(row.id)}
                                className="normal-case text-xs font-medium text-red-600 hover:underline"
                            >
                                Remove
                            </button>
                        )}
                    </div>
                    <SelectField
                        label={medLabel}
                        className="col-span-12 sm:col-span-6 lg:col-span-3"
                        name={`${section}_month_${row.id}`}
                        value={row.month}
                        onChange={(e) => {
                            const month = e.target.value;
                            // Guard: a month already chosen in another row of this section is refused.
                            if (rows.some((r) => r.id !== row.id && r.month === month)) return;
                            onChange(row.id, { month });
                        }}
                        // Months taken by other rows are hidden; this row keeps its own selection.
                        options={MONTH_OPTIONS.filter(
                            (m) => m.value === row.month || !usedMonths.has(m.value)
                        )}
                    />
                    <Field
                        label="Provided by Facility (PBF)"
                        placeholder="No."
                        className="col-span-12 sm:col-span-6 lg:col-span-3"
                        name={`${section}_pbf_${row.id}`}
                        value={row.pbf}
                        onChange={(e) => onChange(row.id, { pbf: digitsOnly(e.target.value) })}
                        onKeyDown={blockNonDigitKeys}
                        type="number"
                        inputMode="numeric"
                        min="0"
                        step="1"
                    />
                    <Field
                        label="Out of Pocket"
                        placeholder="No."
                        className="col-span-12 sm:col-span-6 lg:col-span-3"
                        name={`${section}_oop_${row.id}`}
                        value={row.oop}
                        onChange={(e) => onChange(row.id, { oop: digitsOnly(e.target.value) })}
                        onKeyDown={blockNonDigitKeys}
                        type="number"
                        inputMode="numeric"
                        min="0"
                        step="1"
                    />
                    {/* Calculated: "Both" when PBF is 60% or more of the total (PBF + out of pocket). */}
                    <RadioField
                        label="If PBF is 60% or above"
                        name={`${section}_both_${row.id}`}
                        className="col-span-12 sm:col-span-6 lg:col-span-3"
                        value={computePbfBoth(row.pbf, row.oop)}
                        disabled
                        options={[{ value: "Both", label: "Both" }]}
                    />
                </div>
            ))}

            <div>
                <button
                    type="button"
                    onClick={onAdd}
                    disabled={allMonthsUsed}
                    className="rounded-lg border border-blue-500 px-3 py-1.5 text-sm font-medium normal-case text-blue-600 hover:bg-blue-50 disabled:cursor-not-allowed disabled:opacity-50 disabled:hover:bg-transparent"
                >
                    + Add medication
                </button>
                {allMonthsUsed && (
                    <span className="ml-3 text-xs normal-case text-slate-500">
                        All 12 months are already used.
                    </span>
                )}
            </div>
        </div>
    );
}

// Stored medication rows keyed by supplement | source | year-month, remembering the raw
// date_given value so updates and deletes can match the exact row.
function supplementMap(rows: Record<string, any>[]) {
    const map = new Map<string, { raw: string; tablets: string }>();
    for (const sp of rows) {
        const raw = String(sp.date_given ?? "");
        map.set(`${sp.supplement}|${sp.provided_by}|${raw.slice(0, 7)}`, {
            raw,
            tablets: String(sp.tablets ?? ""),
        });
    }
    return map;
}

type LoadState = "loading" | "ready" | "notfound" | "error";

// Reads the first non-null value among several possible column names.
const pick = (o: Record<string, any> | null | undefined, ...keys: string[]) => {
    for (const k of keys) if (o && o[k] !== null && o[k] !== undefined) return String(o[k]);
    return "";
};

function EditPatientPhilPENForm() {
    // /philpen/edit/[philpenId]: the slug is the risk assessment's assessment_id.
    // useParams() can type a param as string | string[] | undefined, so narrow it to a plain string.
    const params = useParams();
    const rawId = params?.philpenId;
    const philpenId = Array.isArray(rawId) ? (rawId[0] ?? "") : (rawId ?? "");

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
    const [touched, setTouched] = useState<Record<string, boolean>>({});
    const [notices, setNotices] = useState<Record<string, string>>({});
    const [saveErrors, setSaveErrors] = useState<string[]>([]);
    const [saveMessage, setSaveMessage] = useState("");
    const [isSaving, setIsSaving] = useState(false);

    // Medication rows for each section; every row is a month + PBF + out of pocket.
    const [htnMeds, setHtnMeds] = useState<MedRow[]>([newMedRow(1)]);
    const [diabMeds, setDiabMeds] = useState<MedRow[]>([newMedRow(1)]);
    const nextMedId = useRef(2);

    const [submitState, setSubmitState] = useState(false);
    const [agreedState, setAgreedState] = useState(false); 

    type SetMeds = React.Dispatch<React.SetStateAction<MedRow[]>>;

    function addMedRow(set: SetMeds) {
        const id = nextMedId.current++;
        set((prev) => (prev.length >= MONTH_OPTIONS.length ? prev : [...prev, newMedRow(id)]));
    }
    function updateMedRow(set: SetMeds, id: number, patch: Partial<MedRow>) {
        set((prev) => prev.map((r) => (r.id === id ? { ...r, ...patch } : r)));
    }
    function removeMedRow(set: SetMeds, id: number) {
        set((prev) => (prev.length > 1 ? prev.filter((r) => r.id !== id) : prev));
    }

    const htnAverage = computeHtnAverage(form);
    const htnResult = computeHtnResult(form);
    // Until new readings are entered, show the saved result; once they are, show the freshly calculated one.
    const [storedDiabResult, setStoredDiabResult] = useState("");
    const diabComputed = computeDiabResult(form);
    const diabResult = diabComputed || storedDiabResult;
    // Blood sugar readings live in philpen_bsl. Saved readings are shown as they are; only when
    // they change (or are entered for the first time) do they get re-saved and the result recalculated.
    const [storedBslSig, setStoredBslSig] = useState("[]");
    const readingsChanged = bslSignature(bslRowsFromForm(form)) !== storedBslSig;

    // What exists in the database right now, so Save can update, insert or delete the difference.
    const dbRef = useRef({
        patientId: "" as string,
        assessedBy: "" as string,
        bpNos: [] as number[],
        htnLab: false,
        diabLab: false,
        supplements: new Map<string, { raw: string; tablets: string }>(),
    });

    // Today comes from the clock hook, never from new Date() during render.
    const todayISO = useTodayISO() || undefined;

    const age = useMemo(() => {
        if (!form.birth_date || !todayISO) return "";
        const [y, m, d] = form.birth_date.split("-").map(Number);
        const [ty, tm, td] = todayISO.split("-").map(Number);
        if (!y || !m || !d) return "";
        let years = ty - y;
        if (tm < m || (tm === m && td < d)) years--;
        return years >= 0 ? String(years) : "";
    }, [form.birth_date, todayISO]);

    function getBMI() {
        let h = form.height_cm;
        let w = new Number(form.weight_kg);
    }

    function handleChange(
        e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>
    ) {
        const { name } = e.target;
        let value = e.target.value;

        const sanitize = SANITIZERS[name];
        if (sanitize) {
            const result = sanitize(value);
            value = result.value;
            setNotices((prev) => ({ ...prev, [name]: result.notice ?? "" }));
        }

        setForm((prev) => {
            const next = { ...prev, [name]: value };

            if (name === "hypertension" && value !== "yes")
                next.onmeds_hypertension = "";
            if (name === "diabetes" && value !== "yes") next.onmeds_diabetes = "";
            if (name === "high_cholesterol" && value !== "yes")
                next.onmeds_cholesterol = "";
            if (name === "exercise" && value !== "yes") next.freqex = "";

            if (name === "currentsmoker" && value === "yes") {
                next.formersmoker = "no";
            }

            if (name === "formersmoker" && value === "yes") {
                next.currentsmoker = "no";
            }

            // The unit is shared by both readings. Changing it makes the old values
            // meaningless, and HbA1c has no Fasting/Random type.
            if (name === "bs_unit") {
                next.bs1_value = "";
                next.bs2_value = "";
                if (value === "HbA1c") {
                    next.bs1_type = "";
                    next.bs2_type = "";
                }
            }
            // Classic symptoms only apply to mg/dL or mmol/L.
            if (!isGlucoseUnit(next.bs_unit)) next.bs_symptoms = "";

            // Screening can't be dated in the future
            if (
                (name === "htn_dx_date1" ||
                    name === "htn_dx_date2") &&
                value > getTodayISO()
            ) {
                (next as Record<string, string>)[name] = getTodayISO();
            }

            // Duration and nicotine product apply to current or previous smokers
            if (next.currentsmoker !== "yes" && next.formersmoker !== "yes") {
                next.durationsmoking = "";
                next.nicotine_type = "";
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
            if (trimmed !== e.target.value) setForm((prev) => ({ ...prev, [name]: trimmed }));
        }
    }

    // Hard limit for date inputs: once the user leaves one, a value outside its own min / max
    // (or before MIN_DATE) is pulled back to the limit. Done on blur rather than per keystroke
    // so typing a year digit by digit isn't interrupted. Runs through handleChange so any
    // derived values stay in step.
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

    function errorFor(name: keyof typeof EMPTY_FIELDS): string {
        if (notices[name]) return notices[name];
        const check = checkField(name, form[name], form);
        if (!check) return "";
        return !check.soft || touched[name] ? check.message : "";
    }

    // Every problem with the form right now. Pure, so it can run on each render
    // and drive the live indicator in the sidebar.
    function collectIssues() {
        const issues: { part: number; message: string; field?: string }[] = getMissingFields().map((key) => ({
            part: PART_2_FIELDS.has(key) ? 2 : 1,
            message: `${FIELD_LABELS[key] ?? key} is required.`,
            field: key,
        }));
        for (const name of CHECKED_FIELDS) {
            // The 2nd BP reading only applies to newly diagnosed patients, and the repeat
            // blood sugar only after a positive 1st reading.
            if ((name === "htn_sys2" || name === "htn_dia2" || name === "htn_dx_date2") && form.htn_status !== "Newly Diagnosed") continue;
            if (name === "bs2_value" && diabReadingStatus(form.bs_unit, form.bs1_type, form.bs1_value, form.bs_symptoms) !== "pos") continue;
            const check = checkField(name, form[name], form);
            if (!check) continue;
            // Screening checks have short messages, so name the reading they belong to.
            const message = /^(htn_|bs|bp)/.test(name)
                ? `${FIELD_LABELS[name] ?? name} - ${check.message.charAt(0).toLowerCase()}${check.message.slice(1)}`
                : check.message;
            issues.push({ part: PART_2_FIELDS.has(name) ? 2 : 1, message, field: name });
        }
        // A medication row with an amount but no month would be dropped on save.
        const monthlessRows = (label: string, rows: MedRow[]) =>
            rows.forEach((row, i) => {
                if (row.month === "" && (row.pbf !== "" || row.oop !== "")) {
                    issues.push({ part: 2, message: `${label} ${i + 1}: month is required.` });
                }
            });
        monthlessRows("Antihypertensive medication", htnMeds);
        monthlessRows("Antidiabetic medication", diabMeds);
        return issues;
    }

    // Gate for Save: reveals inline errors and jumps to the first part with a problem.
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

    function submitOnClick() {
        if (isSaving || !validateForm()) return;
        setSubmitState(true);
    }

    async function handleSaveEntry() {
        
        try {
            const ok = await submitFieldData();
            if (ok) {
                // The form is intentionally left as is after saving.
                setSaveErrors([]);
                setSaveMessage("PhilPEN record updated successfully.");
            } else {
                setSaveErrors(["The record could not be saved. Check the console and try again."]);
                setSaveMessage("Unable to complete the PhilPEN save.");
            }
        } catch (error) {
            console.error("PhilPEN save failed:", error);
            setSaveErrors([
                errorMessage(error),
            ]);
            setSaveMessage("Unable to complete the PhilPEN save.");
        } finally {
            setIsSaving(false);
        }
    }

    const total = PARTS.length;
    const pad = (n: number) => String(n).padStart(2, "0");

    function goTo(id: number) {
        setActive(id);
    }

    // Fills the form (and remembers what is in the database) from the assessment, its patient,
    // BP readings, lab results and medication rows.
    async function loadAll() {
        setLoadState("loading");
        setLoadError("");
        try {
            const { data: riskRows, error: riskErr } = await supabase
                .from("risk_assessments")
                .select("*")
                .eq("assessment_id", philpenId)
                .limit(1);
            if (riskErr) throw riskErr;
            if (!riskRows || riskRows.length === 0) {
                setLoadState("notfound");
                return;
            }
            const r = riskRows[0] as Record<string, any>;

            const [patientRes, bpRes, labRes, suppRes, bslRes] = await Promise.all([
                supabase.rpc("get_patient", { p_patient_id: r.patient_id }),
                supabase.from("bp_readings").select("*").eq("assessment_id", philpenId).order("reading_no", { ascending: true }),
                supabase.from("lab_results").select("*").eq("assessment_id", philpenId),
                supabase.from("philpen_supplements").select("*").eq("risk_assessment_id", philpenId),
                supabase.from("philpen_bsl").select("*").eq("assessment_id", philpenId).order("id", { ascending: true }),
            ]);
            for (const res of [patientRes, bpRes, labRes, suppRes, bslRes]) if (res.error) throw res.error;

            const patientData = patientRes.data as any;
            const p: Record<string, any> | null = Array.isArray(patientData) ? patientData[0] ?? null : patientData ?? null;
            const bp = (bpRes.data ?? []) as Record<string, any>[];
            const labs = (labRes.data ?? []) as Record<string, any>[];
            const supp = (suppRes.data ?? []) as Record<string, any>[];
            const bslRows = (bslRes.data ?? []) as Record<string, any>[];
            const dateOnly = (v: unknown) => (v ? String(v).slice(0, 10) : "");

            // Blood pressure: two readings means Newly Diagnosed, one means Known Hypertensive.
            const bp1 = bp.find((x) => Number(x.reading_no) === 1);
            const bp2 = bp.find((x) => Number(x.reading_no) === 2);
            const htnStatus = bp2 ? "Newly Diagnosed" : bp1 ? "Known Hypertensive" : "";

            // The single stored test date is the 2nd reading's date for Newly Diagnosed
            // and the 1st reading's date for Known Hypertensive (same rule used when saving).
            const htnLab = labs.find((x) => x.test_type === "hypertension");
            const diabLab = labs.find((x) => x.test_type === "diabetes");
            const htnDate = dateOnly(htnLab?.test_date);

            setForm({
                ...EMPTY_FIELDS,
                // Client information (patient details come from get_patient)
                assessment_date: dateOnly(r.assessment_date),
                patient_id: String(r.patient_id ?? ""),
                last_name: pick(p, "last_name", "lastname"),
                first_name: pick(p, "first_name", "firstname"),
                middle_name: pick(p, "middle_name", "middlename"),
                suffix: pick(p, "suffix"),
                birth_date: dateOnly(pick(p, "birth_date", "birthdate", "date_of_birth")),
                sex: pick(p, "sex"),
                address: pick(p, "address"),
                contact_number: pick(p, "contact_number", "contact_no"),
                height_cm: pick(r, "height_cm"),
                weight_kg: pick(r, "weight_kg"),
                // Medical history
                hxheartattack: pick(r, "personal_hx_heart_attack_stroke"),
                hxheartattackfamily: pick(r, "family_hx_heart_attack_stroke"),
                hypertension: pick(r, "hypertension"),
                onmeds_hypertension: pick(r, "hypertension_on_meds"),
                diabetes: pick(r, "diabetes"),
                onmeds_diabetes: pick(r, "diabetes_on_meds"),
                high_cholesterol: pick(r, "high_cholesterol"),
                onmeds_cholesterol: pick(r, "cholesterol_on_meds"),
                // Lifestyle
                currentsmoker: pick(r, "currently_smoking"),
                durationsmoking: pick(r, "smoking_duration"),
                formersmoker: pick(r, "former_smoker"),
                nicotine_type: pick(r, "substance"),
                heavy_alcohol: pick(r, "heavy_alcohol"),
                exercise: pick(r, "exercises"),
                freqex: pick(r, "exercise_frequency"),
                balanced_diet: pick(r, "balanced_diet"),
                sleeps_6_hours: pick(r, "sleeps_6_hours"),
                // Screening
                htn_status: htnStatus,
                htn_sys1: pick(bp1, "systolic"),
                htn_dia1: pick(bp1, "diastolic"),
                htn_sys2: pick(bp2, "systolic"),
                htn_dia2: pick(bp2, "diastolic"),
                htn_dx_date1: htnStatus === "Known Hypertensive" ? htnDate : "",
                htn_dx_date2: htnStatus === "Newly Diagnosed" ? htnDate : "",
                // Blood sugar readings (the "classic symptoms" answer is not stored, so it stays blank)
                ...bslFormValues(bslRows),
            });
            setStoredDiabResult(pick(diabLab, "result_value"));
            setStoredBslSig(bslSignature(bslRows));

            // Medication rows: one row per supplement + month, with PBF and OOP amounts.
            const rowsFor = (supplement: string): MedRow[] => {
                const byMonth = new Map<string, MedRow>();
                for (const sp of supp.filter((x) => x.supplement === supplement)) {
                    const raw = String(sp.date_given ?? "");
                    const option = MONTH_OPTIONS[parseInt(raw.slice(5, 7), 10) - 1];
                    if (!option) continue;
                    const key = raw.slice(0, 7);
                    let row = byMonth.get(key);
                    if (!row) {
                        row = { ...newMedRow(nextMedId.current++), month: option.value, year: raw.slice(0, 4) };
                        byMonth.set(key, row);
                    }
                    const amount = String(sp.tablets ?? "");
                    if (sp.provided_by === "pbf") row.pbf = amount;
                    else if (sp.provided_by === "oop") row.oop = amount;
                }
                const rows = [...byMonth.entries()].sort(([a], [b]) => a.localeCompare(b)).map(([, row]) => row);
                return rows.length ? rows : [newMedRow(nextMedId.current++)];
            };
            setHtnMeds(rowsFor("Antihypertensive"));
            setDiabMeds(rowsFor("Antidiabetic"));

            dbRef.current = {
                patientId: String(r.patient_id ?? ""),
                assessedBy: String(r.assessed_by ?? ""),
                bpNos: bp.map((x) => Number(x.reading_no)),
                htnLab: Boolean(htnLab),
                diabLab: Boolean(diabLab),
                supplements: supplementMap(supp),
            };

            setTouched({});
            setNotices({});
            setSaveErrors([]);
            setSaveMessage("");
            setLoadState("ready");
        } catch (error) {
            console.error("Loading PhilPEN record failed:", error);
            setLoadError(error instanceof Error ? error.message : "Could not load this record.");
            setLoadState("error");
        }
    }

    useEffect(() => {
        if (philpenId) loadAll();
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [philpenId]);

    // Saves the changes. The form is not cleared afterwards.
    async function submitFieldData() {
        const orNull = (v: string) => (v === "" ? null : v);

        // 1. Risk assessment (patient details are read-only here, so they are not touched).
        const { error: riskErr } = await supabase
            .from("risk_assessments")
            .update({
                weight_kg: parseFloat(form.weight_kg),
                height_cm: parseFloat(form.height_cm),
                personal_hx_heart_attack_stroke: orNull(form.hxheartattack),
                family_hx_heart_attack_stroke: orNull(form.hxheartattackfamily),
                hypertension: orNull(form.hypertension),
                hypertension_on_meds: form.hypertension === "yes" ? orNull(form.onmeds_hypertension) : null,
                diabetes: orNull(form.diabetes),
                diabetes_on_meds: form.diabetes === "yes" ? orNull(form.onmeds_diabetes) : null,
                high_cholesterol: orNull(form.high_cholesterol),
                cholesterol_on_meds: form.high_cholesterol === "yes" ? orNull(form.onmeds_cholesterol) : null,
                currently_smoking: orNull(form.currentsmoker),
                smoking_duration:
                    form.currentsmoker === "yes" || form.formersmoker === "yes"
                        ? orNull(form.durationsmoking)
                        : null,
                former_smoker: orNull(form.formersmoker),
                substance:
                    form.currentsmoker === "yes" || form.formersmoker === "yes"
                        ? orNull(form.nicotine_type)
                        : null,
                heavy_alcohol: orNull(form.heavy_alcohol),
                exercises: orNull(form.exercise),
                exercise_frequency: form.exercise === "yes" ? orNull(form.freqex) : null,
                balanced_diet: orNull(form.balanced_diet),
                sleeps_6_hours: orNull(form.sleeps_6_hours),
            })
            .eq("assessment_id", philpenId);
        if (riskErr) throw riskErr;

        const createdBy = dbRef.current.assessedBy;

        // 2. BP readings: update the ones that exist, add missing ones, drop reading 2
        //    if the patient is now Known Hypertensive.
        const readings = [
            { reading_no: 1, systolic: form.htn_sys1, diastolic: form.htn_dia1 },
            ...(form.htn_status === "Newly Diagnosed"
                ? [{ reading_no: 2, systolic: form.htn_sys2, diastolic: form.htn_dia2 }]
                : []),
        ];
        for (const reading of readings) {
            const exists = dbRef.current.bpNos.includes(reading.reading_no);
            const { error } = exists
                ? await supabase
                      .from("bp_readings")
                      .update({ systolic: reading.systolic, diastolic: reading.diastolic })
                      .eq("assessment_id", philpenId)
                      .eq("reading_no", reading.reading_no)
                : await supabase.from("bp_readings").insert({
                      ...reading,
                      assessment_id: philpenId,
                      created_by: createdBy,
                  });
            if (error) throw error;
        }
        if (readings.length === 1 && dbRef.current.bpNos.includes(2)) {
            const { error } = await supabase
                .from("bp_readings")
                .delete()
                .eq("assessment_id", philpenId)
                .eq("reading_no", 2);
            if (error) throw error;
        }
        dbRef.current.bpNos = readings.map((x) => x.reading_no);

        // 3. Lab results. Hypertension is always recalculated. Diabetes is only touched when
        //    new blood sugar readings were entered, since the readings themselves are not stored.
        const resultText = (v: string) => (v === "1" ? "Positive" : v === "0" ? "Negative" : null);
        const testDate =
            form.htn_status === "Newly Diagnosed"
                ? form.htn_dx_date2 || null
                : form.htn_status === "Known Hypertensive"
                  ? form.htn_dx_date1 || null
                  : null;

        const saveLab = async (testType: string, exists: boolean, fields: Record<string, unknown>) => {
            const { error } = exists
                ? await supabase
                      .from("lab_results")
                      .update(fields)
                      .eq("assessment_id", philpenId)
                      .eq("test_type", testType)
                : await supabase.from("lab_results").insert({
                      assessment_id: philpenId,
                      test_type: testType,
                      created_by: createdBy,
                      ...fields,
                  });
            if (error) console.log(error);
            return !error;
        };

        if (
            !(await saveLab("hypertension", dbRef.current.htnLab, {
                result_value: orNull(htnResult),
                result_text: resultText(htnResult),
                test_date: testDate,
            }))
        ) {
            return false;
        }
        dbRef.current.htnLab = true;

        // Blood sugar readings: replaced as a set whenever they changed (reading 1 is the first row).
        if (readingsChanged) {
            const { error: bslDelErr } = await supabase.from("philpen_bsl").delete().eq("assessment_id", philpenId);
            if (bslDelErr) throw bslDelErr;
            const bslNew = bslRowsFromForm(form).map((row) => ({ ...row, assessment_id: Number(philpenId) }));
            if (bslNew.length > 0) {
                const { error: bslInsErr } = await supabase.from("philpen_bsl").insert(bslNew);
                if (bslInsErr) throw bslInsErr;
            }
            setStoredBslSig(bslSignature(bslRowsFromForm(form)));
        }

        if (diabComputed !== "") {
            if (
                !(await saveLab("diabetes", dbRef.current.diabLab, {
                    result_value: diabComputed,
                    result_text: resultText(diabComputed),
                }))
            ) {
                return false;
            }
            dbRef.current.diabLab = true;
            setStoredDiabResult(diabComputed);
        }

        // 4. Medication rows: compare against what is stored. Matching rows are updated,
        //    new ones inserted, and rows that were removed (or whose month changed) deleted.
        const desired = new Map<string, Record<string, unknown>>();
        const collect = (supplement: string, rows: MedRow[]) => {
            for (const row of rows) {
                const monthIndex = MONTH_OPTIONS.findIndex((m) => m.value === row.month);
                if (monthIndex === -1) continue;
                const year = row.year ?? getTodayISO().slice(0, 4);
                const monthStr = `${year}-${String(monthIndex + 1).padStart(2, "0")}`;
                for (const [providedBy, amount] of [
                    ["pbf", row.pbf],
                    ["oop", row.oop],
                ] as const) {
                    if (amount === "") continue;
                    desired.set(`${supplement}|${providedBy}|${monthStr}`, {
                        supplement,
                        provided_by: providedBy,
                        tablets: amount,
                        // UTC so the date doesn't slip back a day in timezones ahead of UTC (e.g. PH).
                        date_given: new Date(Date.UTC(Number(year), monthIndex, 1)),
                    });
                }
            }
        };
        collect("Antihypertensive", htnMeds);
        collect("Antidiabetic", diabMeds);

        const existing = dbRef.current.supplements;
        // Filters are applied after .update() / .delete(), so this takes the builder.
        const matchRow = (builder: any, key: string) => {
            const [supplement, providedBy] = key.split("|");
            return builder
                .eq("risk_assessment_id", philpenId)
                .eq("supplement", supplement)
                .eq("provided_by", providedBy)
                .eq("date_given", existing.get(key)!.raw);
        };

        // Deleted first so a month change never collides with the row it replaces.
        for (const key of existing.keys()) {
            if (desired.has(key)) continue;
            const { error } = await matchRow(supabase.from("philpen_supplements").delete(), key);
            if (error) throw error;
        }
        for (const [key, row] of desired) {
            const stored = existing.get(key);
            const { error } = !stored
                ? await supabase.from("philpen_supplements").insert({
                      ...row,
                      risk_assessment_id: philpenId,
                      created_by: createdBy,
                  })
                : String(row.tablets) !== stored.tablets
                  ? await matchRow(supabase.from("philpen_supplements").update({ tablets: row.tablets }), key)
                  : { error: null };
            if (error) throw error;
        }

        // Re-read the stored rows so the next save compares against the real data.
        const { data: suppRows, error: suppReadErr } = await supabase
            .from("philpen_supplements")
            .select("*")
            .eq("risk_assessment_id", philpenId);
        if (suppReadErr) console.log(suppReadErr);
        else dbRef.current.supplements = supplementMap((suppRows ?? []) as Record<string, any>[]);

        return true;
    }

    function getMissingFields() {
        // Patient details are read-only on this page, so only the assessment itself is checked.
        const required: (keyof typeof EMPTY_FIELDS)[] = [
            "height_cm",
            "weight_kg",
            // Medical history
            "hxheartattack",
            "hxheartattackfamily",
            "hypertension",
            "diabetes",
            "high_cholesterol",
            // Lifestyle
            "currentsmoker",
            "formersmoker",
            "heavy_alcohol",
            "exercise",
            "balanced_diet",
            "sleeps_6_hours",
            // Screening
            "htn_status",
            "htn_sys1",
            "htn_dia1",
        ];

        if (form.hypertension === "yes") required.push("onmeds_hypertension");
        if (form.diabetes === "yes") required.push("onmeds_diabetes");
        if (form.high_cholesterol === "yes") required.push("onmeds_cholesterol");
        if (form.currentsmoker === "yes" || form.formersmoker === "yes") required.push("durationsmoking");
        if (form.currentsmoker === "yes" || form.formersmoker === "yes") required.push("nicotine_type");
        if (form.exercise === "yes") required.push("freqex");

        // Only the date that is actually stored (the lab test date) is required, and the 2nd
        // reading only for newly diagnosed patients.
        if (form.htn_status === "Newly Diagnosed") {
            required.push("htn_dx_date2", "htn_sys2", "htn_dia2");
        } else {
            required.push("htn_dx_date1");
        }

        // Saved readings stay valid as they are. Readings that are new or changed must be complete
        // so the result can be calculated; older records may have none, which is fine.
        const bslStarted = [form.bs_unit, form.bs1_value, form.bs1_type, form.bs2_value, form.bs2_type, form.bs_symptoms].some(Boolean);
        if (bslStarted && (readingsChanged || storedBslSig === "[]")) {
            required.push("bs_unit", "bs1_value");
            if (form.bs_unit !== "HbA1c") required.push("bs1_type");
            if (isGlucoseUnit(form.bs_unit)) required.push("bs_symptoms");
            // The repeat is confirmatory, so it is only needed once the 1st reading is positive.
            if (diabReadingStatus(form.bs_unit, form.bs1_type, form.bs1_value, form.bs_symptoms) === "pos") {
                required.push("bs2_value");
                if (form.bs_unit !== "HbA1c") required.push("bs2_type");
            }
        }

        return required.filter((key) => form[key].trim() === "");
    }


    const issues = collectIssues();

    const indicator = (
        <>
            {/* Live missing / invalid fields indicator */}
            <div
                className={`mt-3 rounded-lg border p-3 text-sm ${issues.length ? "border-red-300 bg-red-50 text-red-800" : "border-emerald-300 bg-emerald-50 text-emerald-800"}`}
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

    const birthDateMax = () => shiftYearsISO(todayISO, -20);

    if (loadState !== "ready") {
        return (
            <div className="fixed inset-x-0 bottom-0 top-[48px] flex items-center justify-center bg-gradient-to-t from-blue-200 to-white p-6">
                <div className="rounded-2xl border border-black bg-white p-6 text-center text-sm">
                    {loadState === "loading" && <p>Loading PhilPEN record...</p>}
                    {loadState === "notfound" && <p>No PhilPEN record was found for this ID.</p>}
                    {loadState === "error" && (
                        <>
                            <p className="font-semibold text-red-800">The record could not be loaded.</p>
                            <p className="mt-1 text-slate-600">{loadError}</p>
                            <button
                                className="mt-3 rounded-lg bg-blue-500 px-4 py-2 font-medium text-white hover:bg-blue-700"
                                onClick={loadAll}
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
        <div className="fixed inset-x-0 bottom-0 top-[48px] grid w-full grid-cols-1 grid-rows-[auto_1fr] gap-6 overflow-hidden bg-gradient-to-t from-blue-200 to-white p-6 md:grid-cols-[260px_1fr]">
            <div className="col-span-full">
                <BannerCard
                    img={{ src: "/static/philpen.png", alt: "Philpen Banner" }}
                    icon={<HeartPulse className="h-24 w-24 stroke-1" />}
                    overlayColorClassName="bg-gradient-to-r from-blue-500 via-indigo-300 via-55% to-blue-500/35"
                    header="PhilPEN"
                    headerClassName="text-lg"
                    main="Edit Risk Assessment"
                    mainClassName="text-3xl font-semibold"
                    footer="Review and update a saved patient risk assessment"
                    footerClassName="text-lg"
                />
            </div>

            <aside className="no-scrollbar hidden min-h-0 overflow-y-auto [scrollbar-width:none] md:row-start-2 md:block [&::-webkit-scrollbar]:hidden">
                <nav className="rounded-2xl border border-black bg-white p-4">
                    <div className="flex items-center justify-between text-xs font-medium uppercase">
                        <span>Form parts</span>
                        <span>
                            {pad(active)} / {pad(total)}
                        </span>
                    </div>

                    <div className="mt-3 h-2 overflow-hidden rounded-full bg-slate-200">
                        <div
                            className="h-full rounded-full bg-blue-500 transition-all ease-in-out duration-500"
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
                                            ? "bg-blue-500 font-semibold text-white"
                                            : "text-slate-600 hover:bg-blue-300"
                                            }`}
                                    >
                                        {IconComponent && <IconComponent className="h-4 w-4 shrink-0" />}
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
                                className={`overflow-hidden rounded-xl border bg-white ${open ? "border-slate-600" : "border-slate-400"}`}
                            >
                                <button
                                    type="button"
                                    onClick={() => goTo(p.id)}
                                    aria-expanded={open}
                                    className={`flex w-full shrink-0 items-center gap-2 px-4 py-2 text-left ${open ? "bg-[#2474C6] text-white" : "bg-slate-200"}`}
                                >
                                    <span
                                        className={`flex h-7 w-7 px-2 items-center justify-center rounded-md text-xs font-semibold ${open ? "bg-white bg-opacity-20" : "bg-slate-300"}`}
                                    >
                                        {pad(p.id)}
                                    </span>
                                    <span className="text-sm font-semibold uppercase">
                                        {p.heading}
                                    </span>
                                    <span className="ml-auto min-w-0 truncate pl-3 text-xs opacity-70">{p.hint}</span>
                                </button>

                                <div className={`grid transition-all ease-in-out ${open ? "grid-rows-[1fr]" : "grid-rows-[0fr]"}`}>
                                    <div className="min-h-0 overflow-hidden">
                                        <div className="px-5 pb-7 pt-5">
                                            {p.id === 1 && (
                                                <div className="grid grid-cols-12 gap-4">
<p className="col-span-12 normal-case text-xs text-slate-500">
                                                    Patient details are read-only here. Height and weight can be edited.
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

                                                    <Field
                                                        label="Last name"
                                                        className="col-span-12 sm:col-span-4"
                                                        name="last_name"
                                                        disabled
                                                        value={form.last_name}
                                                        onChange={handleChange}
                                                    />
                                                    <Field
                                                        label="First name"
                                                        className="col-span-12 sm:col-span-4"
                                                        name="first_name"
                                                        disabled
                                                        value={form.first_name}
                                                        onChange={handleChange}
                                                    />
                                                    <Field
                                                        label="Middle Name"
                                                        className="col-span-6 sm:col-span-2"
                                                        name="middle_name"
                                                        disabled
                                                        value={form.middle_name}
                                                        onChange={handleChange}
                                                    />
                                                    <SelectField
                                                        label="Suffix"
                                                        className="col-span-6 sm:col-span-2"
                                                        name="suffix"
                                                        disabled
                                                        value={form.suffix}
                                                        onChange={handleChange}
                                                        options={
                form.suffix && !SUFFIX_OPTIONS.some((o) => o.value === form.suffix)
                    ? [...SUFFIX_OPTIONS, { value: form.suffix, label: form.suffix }]
                    : SUFFIX_OPTIONS
            }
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
                                                        type="date"
                                                        label="Date of birth"
                                                        className="col-span-8 sm:col-span-4 lg:col-span-2"
                                                        name="birth_date"
                                                        disabled
                                                        value={form.birth_date}
                                                        onChange={handleChange}
                                                        max={birthDateMax()}
                                                    />
                                                    <Field
                                                        label="Age"
                                                        className="col-span-4 sm:col-span-2 lg:col-span-1"
                                                        value={age}
                                                        readOnly
                                                    />
                                                    <SelectField
                                                        label="Sex"
                                                        className="col-span-12 sm:col-span-3 lg:col-span-2"
                                                        name="sex"
                                                        disabled
                                                        value={form.sex}
                                                        onChange={handleChange}
                                                        options={[
                                                            { value: "Male", label: "Male" },
                                                            { value: "Female", label: "Female" },
                                                        ]}
                                                    />
                                                    <Field
                                                        label="Contact Number"
                                                        placeholder="09XXXXXXXXX"
                                                        className="col-span-12 sm:col-span-3 lg:col-span-3"
                                                        name="contact_number"
                                                        disabled
                                                        value={form.contact_number}
                                                        inputMode="numeric"
                                                        maxLength={11}
                                                        onChange={handleChange}
                                                    />
                                                    <Field
                                                        label="Height (cm)"
                                                        className="col-span-6 sm:col-span-3 lg:col-span-2"
                                                        name="height_cm"
                                                        value={form.height_cm}
                                                        inputMode="numeric"
                                                        maxLength={3}
                                                        placeholder="81-270"
                                                        onChange={handleChange}
                                                        onBlur={handleBlur}
                                                        error={errorFor("height_cm")}
                                                    />
                                                    <Field
                                                        label="Weight (kg)"
                                                        className="col-span-6 sm:col-span-3 lg:col-span-2"
                                                        name="weight_kg"
                                                        value={form.weight_kg}
                                                        inputMode="decimal"
                                                        placeholder="Above 30"
                                                        onChange={handleChange}
                                                        onBlur={handleBlur}
                                                        error={errorFor("weight_kg")}
                                                    />
                                                </div>
                                            )}

                                            {p.id === 2 && (
                                                <div className="space-y-4">
                                                    <>
                                                        {/* MEDICAL HISTORY */}
                                                        <div className="bg-[#e1f0fb]/70 rounded-md p-3 sm:p-4 space-y-3 min-w-0">
                                                            <div className="flex items-center gap-2">
                                                                <Cross className="h-6 w-6 shrink-0 text-[#1677E8] fill-[#1677E8]" />

                                                                <h1 className="text-sm font-semibold">
                                                                    Medical History
                                                                </h1>
                                                                <hr className="border-black/30" />
                                                            </div>

                                                            <div className="grid grid-cols-1 sm:grid-cols-2 items-end gap-x-6 gap-y-5 min-w-0">

                                                                <RadioField
                                                                    label="History of heart attack"
                                                                    name="hxheartattack"
                                                                    value={form.hxheartattack}
                                                                    className="min-w-0 w-full"
                                                                    onChange={handleChange}
                                                                    options={YES_NO}
                                                                />

                                                                <RadioField
                                                                    label="History of heart attack in first degree relative"
                                                                    name="hxheartattackfamily"
                                                                    value={form.hxheartattackfamily}
                                                                    className="min-w-0 w-full"
                                                                    onChange={handleChange}
                                                                    options={YES_NO}
                                                                />

                                                                <RadioField
                                                                    label="Hypertension"
                                                                    name="hypertension"
                                                                    value={form.hypertension}
                                                                    className="min-w-0 w-full"
                                                                    onChange={handleChange}
                                                                    options={YES_NO_UNSURE}
                                                                />

                                                                <DependentGroup disabled={form.hypertension !== "yes"}>
                                                                    <RadioField
                                                                        label="If yes, taking medications?"
                                                                        name="onmeds_hypertension"
                                                                        value={form.onmeds_hypertension}
                                                                        className="min-w-0 w-full"
                                                                        onChange={handleChange}
                                                                        options={YES_NO}
                                                                    />
                                                                </DependentGroup>

                                                                <RadioField
                                                                    label="Diabetes mellitus"
                                                                    name="diabetes"
                                                                    value={form.diabetes}
                                                                    className="min-w-0 w-full"
                                                                    onChange={handleChange}
                                                                    options={YES_NO_UNSURE}
                                                                />

                                                                <DependentGroup disabled={form.diabetes !== "yes"}>
                                                                    <RadioField
                                                                        label="If yes, taking medications?"
                                                                        name="onmeds_diabetes"
                                                                        value={form.onmeds_diabetes}
                                                                        className="min-w-0 w-full"
                                                                        onChange={handleChange}
                                                                        options={YES_NO}
                                                                    />
                                                                </DependentGroup>

                                                                <RadioField
                                                                    label="High cholesterol"
                                                                    name="high_cholesterol"
                                                                    value={form.high_cholesterol}
                                                                    className="min-w-0 w-full"
                                                                    onChange={handleChange}
                                                                    options={YES_NO_UNSURE}
                                                                />

                                                                <DependentGroup disabled={form.high_cholesterol !== "yes"}>
                                                                    <RadioField
                                                                        label="If yes, taking medications?"
                                                                        name="onmeds_cholesterol"
                                                                        value={form.onmeds_cholesterol}
                                                                        className="min-w-0 w-full"
                                                                        onChange={handleChange}
                                                                        options={YES_NO}
                                                                    />
                                                                </DependentGroup>
                                                            </div>
                                                        </div>


                                                        {/* LIFESTYLE & VITALS */}
                                                        <div className="bg-[#e1f0fb]/70 rounded-md p-3 sm:p-4 space-y-3 min-w-0">
                                                            <div className="flex items-center gap-2">
                                                                <HeartPulse className="h-6 w-6 shrink-0 text-[#1677E8]" />
                                                                <h1 className="text-sm font-semibold">
                                                                    Lifestyle & Vitals
                                                                </h1>
                                                                <hr className="border-black/30" />
                                                            </div>

                                                            <div className="grid grid-cols-1 sm:grid-cols-2 items-start gap-x-6 gap-y-5 min-w-0">

                                                                {/* BLOOD PRESSURE */}
                                                                <h1 className="col-span-full font-semibold">
                                                                    Blood pressure (with use of digital device)
                                                                </h1>

                                                                <Field
                                                                    label="Blood pressure 1st Reading"
                                                                    name="bp1streading"
                                                                    className="min-w-0 w-full"
                                                                    value={form.bp1streading}
                                                                    onChange={handleChange}
                                                                    onBlur={handleBlur}
                                                                    error={errorFor("bp1streading")}
                                                                    inputMode="numeric"
                                                                    maxLength={7}
                                                                    placeholder="120/80"
                                                                />

                                                                <Field
                                                                    label="Blood pressure 2nd Reading"
                                                                    name="bp2ndreading"
                                                                    className="min-w-0 w-full"
                                                                    value={form.bp2ndreading}
                                                                    onChange={handleChange}
                                                                    onBlur={handleBlur}
                                                                    error={errorFor("bp2ndreading")}
                                                                    inputMode="numeric"
                                                                    maxLength={7}
                                                                    placeholder="120/80"
                                                                />

                                                                {/* SMOKING HISTORY */}

                                                                <hr className="col-span-full border-gray-300" />
                                                                <div className="col-span-full flex items-center gap-2">
                                                                    <Cigarette className="h-6 w-6 shrink-0 text-[#1677E8]" />

                                                                    <h1 className="col-span-full font-semibold">
                                                                        Smoking History
                                                                    </h1>
                                                                </div>

                                                                <RadioField
                                                                    labelClassName={TWO_LINE_LABEL}
                                                                    label="Current smoker"
                                                                    name="currentsmoker"
                                                                    className="min-w-0 w-full"
                                                                    value={form.currentsmoker}
                                                                    onChange={handleChange}
                                                                    options={YES_NO}
                                                                />

                                                                <DependentGroup disabled={form.currentsmoker !== "yes" && form.formersmoker !== "yes"}>
                                                                    <RadioField
                                                                        labelClassName={TWO_LINE_LABEL}
                                                                        label="If yes, how many years smoking?"
                                                                        name="durationsmoking"
                                                                        className="min-w-0 w-full"
                                                                        value={form.durationsmoking}
                                                                        onChange={handleChange}
                                                                        options={[
                                                                            { value: "less_than_1_year", label: "Less than 1 year" },
                                                                            { value: "1_to_5_years", label: "1 to 5 years" },
                                                                            { value: "more_than_5_years", label: "More than 5 years" },
                                                                        ]}
                                                                    />
                                                                </DependentGroup>

                                                                <RadioField
                                                                    labelClassName={TWO_LINE_LABEL}
                                                                    label="Previous smoker but subsequently discontinued"
                                                                    name="formersmoker"
                                                                    className="min-w-0 w-full"
                                                                    value={form.formersmoker}
                                                                    onChange={handleChange}
                                                                    options={YES_NO}
                                                                />

                                                                <DependentGroup
                                                                    disabled={form.currentsmoker !== "yes" && form.formersmoker !== "yes"}
                                                                >
                                                                    <RadioField
                                                                        labelClassName={TWO_LINE_LABEL}
                                                                        label="Type of nicotine product consumed"
                                                                        name="nicotine_type"
                                                                        className="min-w-0 w-full"
                                                                        value={form.nicotine_type}
                                                                        onChange={handleChange}
                                                                        options={[
                                                                            { value: "vape", label: "Vape" },
                                                                            { value: "tobacco", label: "Tobacco" },
                                                                            { value: "both", label: "Both" },
                                                                        ]}
                                                                    />
                                                                </DependentGroup>

                                                                {/* LIFESTYLE & DIET */}
                                                                <hr className="col-span-full border-gray-300" />
                                                                <div className="col-span-full flex items-center gap-2">
                                                                    <Groceries className="h-6 w-6 shrink-0 text-[#1677E8]" />
                                                                    <h1 className="col-span-full font-semibold">
                                                                        Lifestyle & Diet
                                                                    </h1>
                                                                </div>

                                                                <RadioField
                                                                    labelClassName={TWO_LINE_LABEL}
                                                                    label="Physical exercise?"
                                                                    name="exercise"
                                                                    className="min-w-0 w-full"
                                                                    value={form.exercise}
                                                                    onChange={handleChange}
                                                                    options={YES_NO}
                                                                />

                                                                <DependentGroup disabled={form.exercise !== "yes"}>
                                                                    <RadioField
                                                                        labelClassName={TWO_LINE_LABEL}
                                                                        label="How often is physical exercise done?"
                                                                        name="freqex"
                                                                        className="min-w-0 w-full"
                                                                        value={form.freqex}
                                                                        onChange={handleChange}
                                                                        options={[
                                                                            { value: "up_to_3_per_week", label: "Up to 3 per week" },
                                                                            { value: "3_or_more_per_week", label: "3 or more per week" },
                                                                        ]}
                                                                    />
                                                                </DependentGroup>

                                                                <RadioField
                                                                    labelClassName={TWO_LINE_LABEL}
                                                                    label="Intake of well-balanced diet (vegetables, fruits, meat, fish)?"
                                                                    name="balanced_diet"
                                                                    className="min-w-0 w-full"
                                                                    value={form.balanced_diet}
                                                                    onChange={handleChange}
                                                                    options={YES_NO}
                                                                />

                                                                <RadioField
                                                                    labelClassName={TWO_LINE_LABEL}
                                                                    label="Do you sleep >6 hours per day?"
                                                                    name="sleeps_6_hours"
                                                                    className="min-w-0 w-full"
                                                                    value={form.sleeps_6_hours}
                                                                    onChange={handleChange}
                                                                    options={YES_NO}
                                                                />

                                                                <RadioField
                                                                    labelClassName={TWO_LINE_LABEL}
                                                                    label="Intake of >1 standard alcoholic drink per day?"
                                                                    name="heavy_alcohol"
                                                                    className="min-w-0 w-full"
                                                                    value={form.heavy_alcohol}
                                                                    onChange={handleChange}
                                                                    options={YES_NO}
                                                                />
                                                            </div>
                                                        </div>
                                                    </>

                                                    <div className="col-span-12 grid grid-cols-12 gap-4 bg-[#e1f0fb]/70 rounded-md p-3 sm:p-4 uppercase">
                                                        <div className="col-span-12 flex items-center gap-2 pb-1.5 border-b border-slate-300">
                                                            <ClipboardPenLine className="h-6 w-6 shrink-0 text-blue-600" />
                                                            <h1 className="normal-case text-sm font-bold tracking-wide text-slate-800">
                                                                Screening and Medicine Provision
                                                            </h1>
                                                        </div>

                                                        <div className="col-span-12 grid grid-cols-12 gap-4">
                                                            <div className="col-span-12 flex items-center gap-2 pb-1.5 ">
                                                                {/* <ClipboardPenLine className="h-6 w-6 shrink-0 text-blue-600" /> */}
                                                                <h1 className="normal-case text-base font-bold tracking-wide text-slate-800">
                                                                    Hypertension
                                                                </h1>
                                                            </div>

                                                            {/* Row 1: diagnosis status (and the screening date the saved results use) */}
                                                            <div className="col-span-12 grid grid-cols-12 gap-4">
                                                                <SelectField
                                                                    label="Hypertension Diagnosis Status"
                                                                    name="htn_status"
                                                                    value={form.htn_status}
                                                                    className="col-span-12 sm:col-span-6 lg:col-span-4"
                                                                    onChange={(e) => {
                                                                        const val = e.target.value;
                                                                        setForm((prev) => ({
                                                                            ...prev,
                                                                            htn_status: val,
                                                                            htn_dx_date2: val === "Newly Diagnosed" ? prev.htn_dx_date2 : "",
                                                                            htn_sys2: val === "Newly Diagnosed" ? prev.htn_sys2 : "",
                                                                            htn_dia2: val === "Newly Diagnosed" ? prev.htn_dia2 : "",
                                                                        }));
                                                                    }}
                                                                    options={[
                                                                        { value: "Known Hypertensive", label: "Known Hypertensive" },
                                                                        { value: "Newly Diagnosed", label: "Newly Diagnosed" },
                                                                    ]}
                                                                />
                                                            </div>

                                                            {/* 1st reading */}
                                                            <div className="col-span-12 grid grid-cols-12 gap-4">
                                                                <h2 className="col-span-12 normal-case text-sm font-semibold tracking-wide text-slate-700">
                                                                    1st Reading
                                                                </h2>
                                                                <Field
                                                                    label="Date of Diagnosis"
                                                                    type="date"
                                                                    className="col-span-12 sm:col-span-6 lg:col-span-4"
                                                                    name="htn_dx_date1"
                                                                    max={todayISO}
                                                                    value={form.htn_dx_date1}
                                                                    onChange={handleChange}
                                                                    onBlur={handleBlur}
                                                                    error={errorFor("htn_dx_date1")}
                                                                />
                                                                <FieldGroup label="Blood Pressure" className="col-span-12 sm:col-span-6 lg:col-span-4">
                                                                    <Field
                                                                        aria-label="1st reading systolic"
                                                                        placeholder="Sys"
                                                                        className="w-full"
                                                                        name="htn_sys1"
                                                                        onBlur={handleBlur}
                                                                        error={errorFor("htn_sys1")}
                                                                        value={form.htn_sys1}
                                                                        onChange={handleChange}
                                                                        onKeyDown={blockNonDigitKeys}
                                                                        type="number"
                                                                        min="0"
                                                                        step="1"
                                                                    />
                                                                    <span className="select-none text-lg font-semibold text-slate-600">/</span>
                                                                    <Field
                                                                        aria-label="1st reading diastolic"
                                                                        placeholder="Dia"
                                                                        className="w-full"
                                                                        name="htn_dia1"
                                                                        onBlur={handleBlur}
                                                                        error={errorFor("htn_dia1")}
                                                                        value={form.htn_dia1}
                                                                        onChange={handleChange}
                                                                        onKeyDown={blockNonDigitKeys}
                                                                        type="number"
                                                                        min="0"
                                                                        step="1"
                                                                    />
                                                                </FieldGroup>
                                                            </div>

                                                            {/* 2nd reading: only enabled for newly diagnosed patients */}
                                                            <div className="col-span-12">
                                                                <DependentGroup disabled={form.htn_status !== "Newly Diagnosed"}>
                                                                    <div className="grid grid-cols-12 gap-4">
                                                                        <h2 className="col-span-12 normal-case text-sm font-semibold tracking-wide text-slate-700">
                                                                            2nd Reading
                                                                        </h2>
                                                                        <Field
                                                                            label="Date of Diagnosis"
                                                                            type="date"
                                                                            className="col-span-12 sm:col-span-6 lg:col-span-4"
                                                                            name="htn_dx_date2"
                                                                            max={todayISO}
                                                                            value={form.htn_dx_date2}
                                                                            onChange={handleChange}
                                                                            onBlur={handleBlur}
                                                                            error={errorFor("htn_dx_date2")}
                                                                            min={form.htn_dx_date1 || undefined}
                                                                        />
                                                                        <FieldGroup label="Blood Pressure" className="col-span-12 sm:col-span-6 lg:col-span-4">
                                                                            <Field
                                                                                aria-label="2nd reading systolic"
                                                                                placeholder="Sys"
                                                                                className="w-full"
                                                                                name="htn_sys2"
                                                                                onBlur={handleBlur}
                                                                                error={errorFor("htn_sys2")}
                                                                                value={form.htn_sys2}
                                                                                onChange={handleChange}
                                                                                onKeyDown={blockNonDigitKeys}
                                                                                type="number"
                                                                                min="0"
                                                                                step="1"
                                                                            />
                                                                            <span className="select-none text-lg font-semibold text-slate-600">/</span>
                                                                            <Field
                                                                                aria-label="2nd reading diastolic"
                                                                                placeholder="Dia"
                                                                                className="w-full"
                                                                                name="htn_dia2"
                                                                                onBlur={handleBlur}
                                                                                error={errorFor("htn_dia2")}
                                                                                value={form.htn_dia2}
                                                                                onChange={handleChange}
                                                                                onKeyDown={blockNonDigitKeys}
                                                                                type="number"
                                                                                min="0"
                                                                                step="1"
                                                                            />
                                                                        </FieldGroup>
                                                                    </div>
                                                                </DependentGroup>
                                                            </div>

                                                            {/* Row 4: BP and the auto-calculated result (not user-editable) */}
                                                            <div className="col-span-12 grid grid-cols-12 items-end gap-4">
                                                                {/* Calculated average of the reading(s) above; not user-editable. */}
                                                                <FieldGroup label="Average Blood Pressure" className="col-span-12 sm:col-span-6 lg:col-span-4">
                                                                    <ComputedField
                                                                        className="w-full"
                                                                        value={htnAverage.systolic}
                                                                        placeholder="Sys"
                                                                    />
                                                                    <span className="select-none text-lg font-semibold text-slate-600">/</span>
                                                                    <ComputedField
                                                                        className="w-full"
                                                                        value={htnAverage.diastolic}
                                                                        placeholder="Dia"
                                                                    />
                                                                </FieldGroup>
                                                                <ComputedField
                                                                    label="Result"
                                                                    className="col-span-12 sm:col-span-6 lg:col-span-4"
                                                                    value={htnResult}
                                                                    options={[
                                                                        { value: "1", label: "1 - Positive (> 140/90 mmHg)" },
                                                                        { value: "0", label: "0 - Negative (\u2264 140/90 mmHg)" },
                                                                    ]}
                                                                />
                                                            </div>

                                                            <MedicationRows
                                                                section="htn"
                                                                medLabel="AntiHypertensive Medication"
                                                                rows={htnMeds}
                                                                onChange={(id, patch) => updateMedRow(setHtnMeds, id, patch)}
                                                                onAdd={() => addMedRow(setHtnMeds)}
                                                                onRemove={(id) => removeMedRow(setHtnMeds, id)}
                                                            />
                                                        </div>

                                                        <div className="col-span-12 grid grid-cols-12 gap-4 pt-2">
                                                            <div className="col-span-12 flex items-center gap-2 pt-4 pb-1.5 border-t border-slate-300">
                                                                {/* ClipboardPenLine className="h-6 w-6 shrink-0 text-blue-600" /> */}
                                                                <h1 className="normal-case text-base font-bold tracking-wide text-slate-800">
                                                                    Type 2 Diabetes Mellitus
                                                                </h1>
                                                            </div>

                                                            <h2 className="col-span-12 normal-case text-sm font-semibold tracking-wide text-slate-700">
                                                                Blood Sugar Level
                                                            </h2>

                                                            {/* Blood sugar readings, stacked */}
                                                            <div className="col-span-12 lg:col-span-8 grid grid-cols-1 gap-4">
                                                                <BloodSugarReading n={1} label="1st Reading" form={form} onChange={handleChange} onBlur={handleBlur} errorFor={errorFor} />
                                                                <BloodSugarReading n={2} label="Confirmatory Repeat" form={form} onChange={handleChange} onBlur={handleBlur} errorFor={errorFor} />
                                                            </div>

                                                            {/* Only relevant (and shown) when the unit is mg/dL or mmol/L. */}
                                                            {isGlucoseUnit(form.bs_unit) && (
                                                                <RadioField
                                                                    label="Classic symptoms of diabetes?"
                                                                    name="bs_symptoms"
                                                                    className="col-span-12 sm:col-span-6 lg:col-span-4"
                                                                    value={form.bs_symptoms}
                                                                    onChange={handleChange}
                                                                    options={YES_NO}
                                                                />
                                                            )}

                                                            {/* Result, calculated from the blood sugar levels above; not user-editable. */}
                                                            <div className="col-span-12 grid grid-cols-12 gap-4">
                                                                <ComputedField
                                                                    label="Result"
                                                                    value={diabResult}
                                                                    className="col-span-12 sm:col-span-6 lg:col-span-4"
                                                                    options={[
                                                                        { value: "1", label: "1 - Positive" },
                                                                        { value: "0", label: "0 - Negative" },
                                                                    ]}
                                                                />
                                                            </div>

                                                            <MedicationRows
                                                                section="diab"
                                                                medLabel="Antidiabetic Medication"
                                                                rows={diabMeds}
                                                                onChange={(id, patch) => updateMedRow(setDiabMeds, id, patch)}
                                                                onAdd={() => addMedRow(setDiabMeds)}
                                                                onRemove={(id) => removeMedRow(setDiabMeds, id)}
                                                            />
                                                        </div>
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

                <Modal
                                    state={submitState}
                                    stateSetter={setSubmitState}
                                    modalWindowClassName="absolute max-w-[33%] h-fit z-50"
                                >
                                    <div className="flex flex-col">
                                        <header>
                                            <h1 className="text-2xl">
                                                Save Confirmation
                                            </h1>
                                        </header>
                                        <LineSeparator />
                                        <p className="">
                                            By ticking the chekbox and clicking Continue, you agree that all the information
                                            you've filled out are complete, accurate, and factual.
                                        </p>
                                        <br />
                                        <div className="flex flex-row gap-2 items-start">
                                            <input
                                                type="checkbox"
                                                onChange={(e) => {
                                                    e.stopPropagation();
                                                    setAgreedState(e.target.checked);
                                                    console.log(agreedState);
                                                }}
                                                checked={agreedState}
                                                className="mt-[5px]"
                                            ></input>
                                            <p>I agree and confirm that this information is true, factual, and accurate.</p>
                                        </div>
                
                                        <br />
                                        <div className="grid grid-cols-2 gap-4">
                                            <button className="font-semibold border-2 border-gray-300 py-2 rounded-2xl"
                                                onClick={(e) => {
                                                    e.stopPropagation();
                                                    setSubmitState(false);
                                                }}>
                                                Cancel
                                            </button>
                                            <button
                                                className={`font-semibold border-2 border-red-400 py-2 rounded-2xl bg-[#d35959] text-gray-200 ${agreedState ? "" : "disabled bg-gray-300 border-gray-200 cursor-default"}`}
                                                onClick={(e) => {
                                                    e.stopPropagation()
                                                    setIsSaving(true);
                                                    setSaveMessage("Saving PhilPEN record...");
                                                    handleSaveEntry();
                                                    setSubmitState(false);
                                                }}>
                                                Continue
                                            </button>
                                        </div>
                                    </div>
                                </Modal>

                <footer className="flex flex-col-reverse gap-3 border-t border-[#e2ded2] px-4 py-3 sm:flex-row sm:items-center sm:justify-between sm:px-6 sm:py-4">
                    <button
                        className="w-full rounded-lg border px-4 py-2 text-sm font-medium text-white bg-blue-500 hover:bg-blue-700 sm:w-auto"
                        onClick={loadAll}
                        disabled={isSaving}
                    >
                        Discard changes
                    </button>
                    <div className="flex w-full gap-3 sm:w-auto">
                        <button
                            className="w-full rounded-lg bg-blue-500 px-4 py-2 text-sm sm:w-auto font-medium text-white hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-50 disabled:hover:bg-blue-700"
                            onClick={submitOnClick}
                            disabled={isSaving}
                        >
                            {isSaving ? "Saving..." : "Save entry"}
                        </button>
                    </div>
                </footer>
            </div>
        </div>
    );
}

// useParams() reads the URL at request time, so Next.js requires it to sit under a
// Suspense boundary. The page exports this wrapper; the form itself lives in EditPatientPhilPENForm.
export default function EditPatientPhilPEN() {
  return (
    <Suspense
      fallback={
        <div className="fixed inset-x-0 bottom-0 top-[48px] flex items-center justify-center bg-gradient-to-t from-blue-200 to-white p-6">
          <div className="rounded-2xl border border-black bg-white p-6 text-center text-sm">
            <p>Loading PhilPEN record...</p>
          </div>
        </div>
      }
    >
      <EditPatientPhilPENForm />
    </Suspense>
  );
}
