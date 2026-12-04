"use client";
import React, { Suspense, useEffect, useMemo, useRef, useState } from "react";
import { useSearchParams, useParams, useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";
import {
    Field,
    SelectField,
    RadioField,
    FieldGroup,
    DependentGroup,
    ComputedField,
} from "@/components/forms/form-fields";
import BannerCard from "@/components/layout/banner-card";
import {
    FileUser,
    FileExclamationPoint,
    HeartPulse,
    Cross,
    Cigarette,
    Groceries,
    ClipboardPenLine,
} from "lucide-react";
import { startTransition } from "react";

/* ------------------------------------------------------------------ */
/* NOTE                                                                */
/* ------------------------------------------------------------------ */
/* Constants and helpers below are duplicated from the create page so   */
/* this file is self-contained. Consider extracting them into a shared  */
/* module (e.g. `lib/philpen/constants.ts`) so both pages import them.  */
/* ------------------------------------------------------------------ */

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

const YES_NO_UNSURE = [...YES_NO, { value: "dont_know", label: "I don't know" }];

const TWO_LINE_LABEL = "sm:flex sm:min-h-[2.5rem] sm:items-end";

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
    assessment_date: new Date().toLocaleDateString("en-CA", {
        timeZone: "Asia/Manila",
    }),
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

    currentsmoker: "",
    durationsmoking: "",
    formersmoker: "",
    nicotine_type: "",
    heavy_alcohol: "",
    exercise: "",
    freqex: "",
    balanced_diet: "",
    sleeps_6_hours: "",

    htn_status: "",
    htn_dx_date1: "",
    htn_sys1: "",
    htn_dia1: "",
    htn_dx_date2: "",
    htn_sys2: "",
    htn_dia2: "",

    initialMedNeeds: "",
    changedPrescription: "",
    bs_unit: "",
    bs1_type: "",
    bs1_value: "",
    bs2_type: "",
    bs2_value: "",
    bs_symptoms: "",
};

/* ------------------------------------------------------------------ */
/* Input validation helpers                                            */
/* ------------------------------------------------------------------ */

type Sanitized = { value: string; notice?: string };
type Check = { message: string; soft?: boolean } | null;

const sanitizeName = (raw: string): Sanitized => {
    const value = raw.replace(/\d/g, "");
    return value !== raw ? { value, notice: "Numbers are not allowed in names." } : { value };
};

const sanitizeContact = (raw: string): Sanitized => {
    const digits = raw.replace(/\D/g, "");
    const value = digits.slice(0, 11);
    if (digits !== raw) return { value, notice: "Digits only (0-9)." };
    if (digits.length > 11) return { value, notice: "Contact number is exactly 11 digits." };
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

const sanitizeWholeNumber = (raw: string): Sanitized => ({
    value: raw.replace(/\D/g, "").replace(/^0+(?=\d)/, ""),
});

const sanitizeDecimal = (raw: string): Sanitized => {
    const [intPart, ...rest] = raw.replace(/[^\d.]/g, "").split(".");
    const int = intPart.replace(/^0+(?=\d)/, "");
    return { value: rest.length ? `${int}.${rest.join("")}` : int };
};

const SANITIZERS: Record<string, (raw: string) => Sanitized> = {
    last_name: sanitizeName,
    first_name: sanitizeName,
    middle_name: sanitizeName,
    suffix: sanitizeName,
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

function checkField(name: string, v: string): Check {
    if (!v) return null;
    switch (name) {
        case "contact_number":
            if (!"09".startsWith(v.slice(0, 2))) return { message: "Contact number must start with 09." };
            if (v.length < 11)
                return { message: "Contact number must be exactly 11 digits.", soft: true };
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
            if (n <= 30) return { message: "Weight must be above 30 kg.", soft: true };
            return null;
        }
    }
    return null;
}

const CHECKED_FIELDS = ["contact_number", "height_cm", "weight_kg"] as const;

/* ------------------------------------------------------------------ */
/* Screening: auto-calculated results                                  */
/* ------------------------------------------------------------------ */

const HTN_CUTOFF = { systolic: 140, diastolic: 90 };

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

const isGlucoseUnit = (u: string) => u === "mg/dL" || u === "mmol/L";

const BLOOD_SUGAR_TYPES = [
    { value: "Fasting", label: "Fasting" },
    { value: "Random", label: "Random" },
];

const toNumber = (v: string) => {
    const n = parseFloat(v);
    return Number.isFinite(n) ? n : null;
};

const positiveError = (v: string) =>
    v !== "" && !(Number(v) > 0) ? "Must be greater than 0." : "";

const getTodayISO = () => {
    const d = new Date();
    const mm = String(d.getMonth() + 1).padStart(2, "0");
    const dd = String(d.getDate()).padStart(2, "0");
    return `${d.getFullYear()}-${mm}-${dd}`;
};

const digitsOnly = (v: string) => v.replace(/\D/g, "");

const blockNonDigitKeys = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (["-", "+", "e", "E", ".", ","].includes(e.key)) e.preventDefault();
};

const blockNegativeKeys = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (["-", "+", "e", "E"].includes(e.key)) e.preventDefault();
};

const PBF_BOTH_THRESHOLD = 0.6;

function computePbfBoth(pbf: string, oop: string, requireOop = false): "Both" | "" {
    if (requireOop && oop.trim() === "") return "";
    const p = toNumber(pbf) ?? 0;
    const o = toNumber(oop) ?? 0;
    const total = p + o;
    if (p < 0 || o < 0 || total <= 0) return "";
    return p / total >= PBF_BOTH_THRESHOLD ? "Both" : "";
}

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

    if ((sys !== null && sys > HTN_CUTOFF.systolic) || (dia !== null && dia > HTN_CUTOFF.diastolic)) {
        return "1";
    }
    if (sys !== null && sys > 0 && dia !== null && dia > 0) return "0";
    return "";
}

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

    if (symptoms === "yes") return "pos";
    if (symptoms === "no") return "neg";
    return null;
}

function computeDiabResult(f: typeof EMPTY_FIELDS): "1" | "0" | "" {
    const first = diabReadingStatus(f.bs_unit, f.bs1_type, f.bs1_value, f.bs_symptoms);
    if (first === null) return "";
    if (first === "neg") return "0";

    const repeat = diabReadingStatus(f.bs_unit, f.bs2_type, f.bs2_value, f.bs_symptoms);
    if (repeat === null) return "";
    return repeat === "pos" ? "1" : "0";
}

const FIELD_LABELS: Partial<Record<keyof typeof EMPTY_FIELDS, string>> = {
    assessment_date: "Date of assessment",
    last_name: "Last name",
    first_name: "First name",
    address: "Complete address",
    birth_date: "Date of birth",
    contact_number: "Contact number",
    sex: "Sex",
    height_cm: "Height",
    weight_kg: "Weight",
    hxheartattack: "History of heart attack",
    hxheartattackfamily: "History of heart attack in first degree relative",
    hypertension: "Hypertension",
    onmeds_hypertension: "Hypertension medication",
    diabetes: "Diabetes mellitus",
    onmeds_diabetes: "Diabetes medication",
    high_cholesterol: "High cholesterol",
    onmeds_cholesterol: "High cholesterol medication",
    currentsmoker: "Current smoker",
    durationsmoking: "Years of smoking",
    formersmoker: "Previous smoker",
    nicotine_type: "Type of nicotine product consumed",
    heavy_alcohol: "Alcohol intake",
    exercise: "Physical exercise",
    freqex: "Exercise frequency",
    balanced_diet: "Balanced diet",
    sleeps_6_hours: "Sleep over 6 hours",
    htn_status: "Hypertension status",
    htn_dx_date1: "Hypertension 1st reading: date of diagnosis",
    htn_sys1: "Hypertension 1st reading: systolic",
    htn_dia1: "Hypertension 1st reading: diastolic",
    htn_dx_date2: "Hypertension 2nd reading: date of diagnosis",
    htn_sys2: "Hypertension 2nd reading: systolic",
    htn_dia2: "Hypertension 2nd reading: diastolic",
    bs_unit: "Blood sugar units",
    bs1_value: "Blood sugar 1st reading value",
    bs1_type: "Blood sugar 1st reading type",
    bs_symptoms: "Classic symptoms of diabetes",
    bs2_value: "Blood sugar confirmatory repeat value",
    bs2_type: "Blood sugar confirmatory repeat type",
};

const PART_2_FIELDS = new Set<string>([
    "hxheartattack", "hxheartattackfamily", "hypertension", "onmeds_hypertension",
    "diabetes", "onmeds_diabetes", "high_cholesterol", "onmeds_cholesterol",
    "currentsmoker", "durationsmoking", "formersmoker", "nicotine_type", "heavy_alcohol",
    "exercise", "freqex", "balanced_diet", "sleeps_6_hours",
    "htn_status", "htn_dx_date1", "htn_sys1", "htn_dia1",
    "htn_dx_date2", "htn_sys2", "htn_dia2", "bs_unit", "bs1_value", "bs1_type",
    "bs_symptoms", "bs2_value", "bs2_type",
]);

/* ------------------------------------------------------------------ */
/* Blood sugar reading sub-component                                   */
/* ------------------------------------------------------------------ */

function BloodSugarReading({
    n,
    label,
    form,
    onChange,
}: {
    n: 1 | 2;
    label: string;
    form: typeof EMPTY_FIELDS;
    onChange: (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => void;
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
                onKeyDown={blockNegativeKeys}
                error={positiveError(value)}
                type="number"
                min="0"
                step="any"
            />
            <SelectField
                label="Units"
                aria-label={`Blood sugar unit ${n}`}
                className="flex-1 basis-28"
                name="bs_unit"
                value={unit}
                onChange={onChange}
                options={BLOOD_SUGAR_UNITS}
            />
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
/* Repeatable medication rows                                          */
/* ------------------------------------------------------------------ */

type MedRow = { id: number; month: string; pbf: string; oop: string };

const newMedRow = (id: number): MedRow => ({ id, month: "", pbf: "", oop: "" });

function MedicationRows({
    section,
    medLabel,
    rows,
    onChange,
    onAdd,
    onRemove,
    bothRequiresOop = false,
}: {
    section: string;
    medLabel: string;
    rows: MedRow[];
    onChange: (id: number, patch: Partial<MedRow>) => void;
    onAdd: () => void;
    onRemove: (id: number) => void;
    bothRequiresOop?: boolean;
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
                            if (rows.some((r) => r.id !== row.id && r.month === month)) return;
                            onChange(row.id, { month });
                        }}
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
                    <RadioField
                        label="If PBF is 60% or above"
                        name={`${section}_both_${row.id}`}
                        className="col-span-12 sm:col-span-6 lg:col-span-3"
                        value={computePbfBoth(row.pbf, row.oop, bothRequiresOop)}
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

/* ------------------------------------------------------------------ */
/* Data loading helpers                                                */
/* ------------------------------------------------------------------ */

const toDateInput = (v: string | null | undefined) => (v ? v.slice(0, 10) : "");

function monthFromDate(dateStr: string | null | undefined): string {
    if (!dateStr) return "";
    const m = dateStr.slice(0, 7).match(/^\d{4}-(\d{2})$/);
    if (!m) return "";
    const idx = parseInt(m[1], 10) - 1;
    return MONTH_OPTIONS[idx]?.value ?? "";
}

function supplementsToRows(supplements: any[], type: string): MedRow[] {
    const map = new Map<string, { pbf: string; oop: string }>();
    for (const s of supplements) {
        if (s.supplement !== type) continue;
        const month = monthFromDate(s.date_given);
        if (!month) continue;
        const entry = map.get(month) ?? { pbf: "", oop: "" };
        const val = s.tablets != null ? String(s.tablets) : "";
        if (s.provided_by === "pbf") entry.pbf = val;
        else if (s.provided_by === "oop") entry.oop = val;
        map.set(month, entry);
    }
    const rows: MedRow[] = [];
    let id = 1;
    for (const [month, vals] of map.entries()) {
        rows.push({ id: id++, month, pbf: vals.pbf, oop: vals.oop });
    }
    return rows.length ? rows : [newMedRow(1)];
}

async function loadAssessment(assessmentId: number) {
    const { data: ra, error: raErr } = await supabase
        .from("risk_assessments")
        .select("*")
        .eq("assessment_id", assessmentId)
        .single();
    if (raErr || !ra) throw new Error("Risk assessment not found.");

    const { data: patient, error: pErr } = await supabase
        .from("patients")
        .select("*")
        .eq("patient_id", ra.patient_id)
        .single();
    if (pErr || !patient) throw new Error("Patient record not found.");

    const { data: supplements } = await supabase
        .from("philpen_supplements")
        .select("*")
        .eq("risk_assessment_id", assessmentId);

    const { data: labs } = await supabase
        .from("lab_results")
        .select("*")
        .eq("assessment_id", assessmentId);

    const { data: bps } = await supabase
        .from("bp_readings")
        .select("*")
        .eq("assessment_id", assessmentId)
        .order("reading_no", { ascending: true });

    return {
        ra,
        patient,
        supplements: supplements ?? [],
        labs: labs ?? [],
        bps: bps ?? [],
    };
}

/* ------------------------------------------------------------------ */
/* Suspense wrapper                                                    */
/* ------------------------------------------------------------------ */

export default function EditPhilPENPage() {
    return (
        <Suspense
            fallback={
                <div className="fixed inset-x-0 bottom-0 top-[48px] flex items-center justify-center bg-gradient-to-t from-blue-200 to-white">
                    <p className="text-slate-600">Loading...</p>
                </div>
            }
        >
            <EditPhilPENForm />
        </Suspense>
    );
}

/* ------------------------------------------------------------------ */
/* Main edit form                                                      */
/* ------------------------------------------------------------------ */

function EditPhilPENForm() {
    const searchParams = useSearchParams();
    const params = useParams();
    const router = useRouter();

    const rawId = params?.id;
    const paramId = Array.isArray(rawId) ? rawId[0] : rawId;
    const idParam =
        searchParams.get("assessmentId") ??
        searchParams.get("id") ??
        paramId ??
        null;
    const assessmentId = idParam ? parseInt(String(idParam), 10) : null;

    const [loading, setLoading] = useState(true);
    const [loadError, setLoadError] = useState<string | null>(null);
    const [patientId, setPatientId] = useState<number | null>(null);
    const [originalAssessedBy, setOriginalAssessedBy] = useState<string | null>(null);

    const [active, setActive] = useState(1);
    const [form, setForm] = useState(EMPTY_FIELDS);
    const [touched, setTouched] = useState<Record<string, boolean>>({});
    const [notices, setNotices] = useState<Record<string, string>>({});
    const [saveErrors, setSaveErrors] = useState<string[]>([]);
    const [saveMessage, setSaveMessage] = useState("");
    const [isSaving, setIsSaving] = useState(false);

    // Preserved result for the diabetes lab row when readings weren't entered.
    const [storedDiab, setStoredDiab] = useState<{ value: string | null; text: string | null }>({
        value: null,
        text: null,
    });

    const [htnMeds, setHtnMeds] = useState<MedRow[]>([newMedRow(1)]);
    const [diabMeds, setDiabMeds] = useState<MedRow[]>([newMedRow(1)]);
    const nextMedId = useRef(2);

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

    /* -------------------------------------------------------------- */
    /* Load on mount / id change                                       */
    /* -------------------------------------------------------------- */

    useEffect(() => {
        if (!assessmentId || Number.isNaN(assessmentId)) {
            setLoadError(
                "No assessment ID was provided. Open this page as /…/edit?assessmentId=123."
            );
            setLoading(false);
            return;
        }
        let cancelled = false;

        (async () => {
            try {
                setLoading(true);
                const { ra, patient, supplements, labs, bps } = await loadAssessment(assessmentId);
                if (cancelled) return;

                const status = bps.length >= 2 ? "Newly Diagnosed" : "Known Hypertensive";
                const htnLab = labs.find((l: any) => l.test_type === "hypertension");
                const diabLab = labs.find((l: any) => l.test_type === "diabetes");

                const newForm: typeof EMPTY_FIELDS = {
                    ...EMPTY_FIELDS,
                    assessment_date: toDateInput(ra.assessment_date) || EMPTY_FIELDS.assessment_date,
                    last_name: patient.last_name ?? "",
                    first_name: patient.first_name ?? "",
                    middle_name: patient.middle_name ?? "",
                    suffix: patient.suffix ?? "",
                    address: patient.address ?? "",
                    birth_date: toDateInput(patient.birth_date),
                    sex: patient.sex ?? "",
                    contact_number: patient.contact_number ?? "",
                    height_cm: ra.height_cm != null ? String(ra.height_cm) : "",
                    weight_kg: ra.weight_kg != null ? String(ra.weight_kg) : "",
                    hxheartattack: ra.personal_hx_heart_attack_stroke ?? "",
                    hxheartattackfamily: ra.family_hx_heart_attack_stroke ?? "",
                    hypertension: ra.hypertension ?? "",
                    onmeds_hypertension: ra.hypertension_on_meds ?? "",
                    diabetes: ra.diabetes ?? "",
                    onmeds_diabetes: ra.diabetes_on_meds ?? "",
                    high_cholesterol: ra.high_cholesterol ?? "",
                    onmeds_cholesterol: ra.cholesterol_on_meds ?? "",
                    currentsmoker: ra.currently_smoking ?? "",
                    durationsmoking: ra.smoking_duration ?? "",
                    formersmoker: ra.former_smoker ?? "",
                    nicotine_type: ra.substance ?? "",
                    heavy_alcohol: ra.heavy_alcohol ?? "",
                    exercise: ra.exercises ?? "",
                    freqex: ra.exercise_frequency ?? "",
                    balanced_diet: ra.balanced_diet ?? "",
                    sleeps_6_hours: ra.sleeps_6_hours ?? "",
                    htn_status: status,
                    htn_dx_date1: status === "Known Hypertensive" ? toDateInput(htnLab?.test_date) : "",
                    htn_dx_date2: status === "Newly Diagnosed" ? toDateInput(htnLab?.test_date) : "",
                    htn_sys1: bps[0]?.systolic != null ? String(bps[0].systolic) : "",
                    htn_dia1: bps[0]?.diastolic != null ? String(bps[0].diastolic) : "",
                    htn_sys2: bps[1]?.systolic != null ? String(bps[1].systolic) : "",
                    htn_dia2: bps[1]?.diastolic != null ? String(bps[1].diastolic) : "",
                    // Blood-sugar readings are not stored individually; leave empty.
                    bs_unit: "",
                    bs1_type: "",
                    bs1_value: "",
                    bs2_type: "",
                    bs2_value: "",
                    bs_symptoms: "",
                };

                setForm(newForm);
                setPatientId(Number(patient.patient_id));
                setOriginalAssessedBy(ra.assessed_by ?? null);
                setStoredDiab({
                    value: diabLab?.result_value != null ? String(diabLab.result_value) : null,
                    text: diabLab?.result_text ?? null,
                });

                const htnRows = supplementsToRows(supplements, "Antihypertensive");
                const diabRows = supplementsToRows(supplements, "Antidiabetic");
                setHtnMeds(htnRows);
                setDiabMeds(diabRows);
                const allIds = [...htnRows.map((r) => r.id), ...diabRows.map((r) => r.id)];
                nextMedId.current = allIds.length ? Math.max(...allIds) + 1 : 2;

                setLoading(false);
            } catch (err) {
                if (cancelled) return;
                setLoadError(err instanceof Error ? err.message : "Failed to load assessment.");
                setLoading(false);
            }
        })();

        return () => {
            cancelled = true;
        };
    }, [assessmentId]);

    /* -------------------------------------------------------------- */
    /* Derived values                                                  */
    /* -------------------------------------------------------------- */

    const htnAverage = computeHtnAverage(form);
    const htnResult = computeHtnResult(form);

    const bsFieldsTouched =
        form.bs_unit !== "" ||
        form.bs1_value !== "" ||
        form.bs1_type !== "" ||
        form.bs2_value !== "" ||
        form.bs2_type !== "" ||
        form.bs_symptoms !== "";

    const computedDiab = computeDiabResult(form);
    // If readings haven't been touched, show the saved result.
    const displayedDiab = bsFieldsTouched ? computedDiab : (storedDiab.value ?? "");

    const age = useMemo(() => {
        if (!form.birth_date) return "";
        const [y, m, d] = form.birth_date.split("-").map(Number);
        if (!y || !m || !d) return "";
        const today = new Date();
        let years = today.getFullYear() - y;
        const monthDiff = today.getMonth() + 1 - m;
        if (monthDiff < 0 || (monthDiff === 0 && today.getDate() < d)) {
            years--;
        }
        return years >= 0 ? String(years) : "";
    }, [form.birth_date]);

    /* -------------------------------------------------------------- */
    /* Change handlers                                                 */
    /* -------------------------------------------------------------- */

    function handleChange(e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) {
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

            if (name === "hypertension" && value !== "yes") next.onmeds_hypertension = "";
            if (name === "diabetes" && value !== "yes") next.onmeds_diabetes = "";
            if (name === "high_cholesterol" && value !== "yes") next.onmeds_cholesterol = "";
            if (name === "exercise" && value !== "yes") next.freqex = "";

            if (name === "currentsmoker" && value === "yes") next.formersmoker = "no";
            if (name === "formersmoker" && value === "yes") next.currentsmoker = "no";

            if (name === "bs_unit") {
                next.bs1_value = "";
                next.bs2_value = "";
                if (value === "HbA1c") {
                    next.bs1_type = "";
                    next.bs2_type = "";
                }
            }
            if (!isGlucoseUnit(next.bs_unit)) next.bs_symptoms = "";

            if ((name === "htn_dx_date1" || name === "htn_dx_date2") && value > getTodayISO()) {
                (next as Record<string, string>)[name] = getTodayISO();
            }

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
    }

    function errorFor(name: keyof typeof EMPTY_FIELDS): string {
        if (notices[name]) return notices[name];
        const check = checkField(name, form[name]);
        if (!check) return "";
        return !check.soft || touched[name] ? check.message : "";
    }

    /* -------------------------------------------------------------- */
    /* Validation                                                      */
    /* -------------------------------------------------------------- */

    function getMissingFields() {
        const required: (keyof typeof EMPTY_FIELDS)[] = [
            "assessment_date",
            "last_name",
            "first_name",
            "address",
            "birth_date",
            "contact_number",
            "sex",
            "height_cm",
            "weight_kg",
            "hxheartattack",
            "hxheartattackfamily",
            "hypertension",
            "diabetes",
            "high_cholesterol",
            "currentsmoker",
            "formersmoker",
            "heavy_alcohol",
            "exercise",
            "balanced_diet",
            "sleeps_6_hours",
        ];

        if (form.hypertension === "yes") required.push("onmeds_hypertension");
        if (form.diabetes === "yes") required.push("onmeds_diabetes");
        if (form.high_cholesterol === "yes") required.push("onmeds_cholesterol");
        if (form.currentsmoker === "yes" || form.formersmoker === "yes") required.push("durationsmoking");
        if (form.currentsmoker === "yes" || form.formersmoker === "yes") required.push("nicotine_type");
        if (form.exercise === "yes") required.push("freqex");

        required.push(
            "htn_status",
            "htn_dx_date1",
            "htn_sys1",
            "htn_dia1",
            // Only require bs_unit/bs1_value if the user is trying to change them.
            ...(bsFieldsTouched ? (["bs_unit", "bs1_value"] as (keyof typeof EMPTY_FIELDS)[]) : [])
        );
        if (form.htn_status === "Newly Diagnosed") required.push("htn_dx_date2", "htn_sys2", "htn_dia2");
        if (bsFieldsTouched) {
            if (form.bs_unit !== "HbA1c") required.push("bs1_type");
            if (isGlucoseUnit(form.bs_unit)) required.push("bs_symptoms");
            if (
                diabReadingStatus(form.bs_unit, form.bs1_type, form.bs1_value, form.bs_symptoms) === "pos"
            ) {
                required.push("bs2_value");
                if (form.bs_unit !== "HbA1c") required.push("bs2_type");
            }
        }

        return required.filter((key) => form[key].trim() === "");
    }

    function collectIssues() {
        const issues: { part: number; message: string }[] = getMissingFields().map((key) => ({
            part: PART_2_FIELDS.has(key) ? 2 : 1,
            message: `${FIELD_LABELS[key] ?? key} is required.`,
        }));
        for (const name of CHECKED_FIELDS) {
            const check = checkField(name, form[name]);
            if (check) issues.push({ part: 1, message: check.message });
        }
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

    function validateForm() {
        const found = collectIssues();
        if (found.length === 0) return true;
        setTouched((prev) => ({
            ...prev,
            ...Object.fromEntries(CHECKED_FIELDS.map((n) => [n, true])),
        }));
        setActive(Math.min(...found.map((i) => i.part)));
        return false;
    }

    /* -------------------------------------------------------------- */
    /* Save                                                            */
    /* -------------------------------------------------------------- */

    async function handleSaveEntry() {
        if (isSaving || !validateForm()) return;
        setIsSaving(true);
        setSaveMessage("Saving changes...");
        try {
            await submitFieldData();
            setSaveMessage("Assessment updated successfully.");
            setSaveErrors([]);
        } catch (error) {
            console.error("PhilPEN update failed:", error);
            setSaveErrors([
                error instanceof Error ? error.message : "An unexpected database error occurred.",
            ]);
            setSaveMessage("Unable to complete the update.");
        } finally {
            setIsSaving(false);
        }
    }

    async function submitFieldData() {
        if (!assessmentId || !patientId) throw new Error("Missing assessment or patient ID.");

        const orNull = (v: string) => (v === "" ? null : v);

        // 1. Patient contact info (identity fields are read-only).
        const { error: pErr } = await supabase
            .from("patients")
            .update({
                address: orNull(form.address),
                contact_number: orNull(form.contact_number),
            })
            .eq("patient_id", patientId);
        if (pErr) throw pErr;

        // 2. Risk assessment row (assessed_by is preserved).
        const { error: raErr } = await supabase
            .from("risk_assessments")
            .update({
                assessment_date: form.assessment_date,
                weight_kg: parseFloat(form.weight_kg),
                height_cm: parseFloat(form.height_cm),
                personal_hx_heart_attack_stroke: orNull(form.hxheartattack),
                family_hx_heart_attack_stroke: orNull(form.hxheartattackfamily),
                hypertension: orNull(form.hypertension),
                hypertension_on_meds:
                    form.hypertension === "yes" ? orNull(form.onmeds_hypertension) : null,
                diabetes: orNull(form.diabetes),
                diabetes_on_meds:
                    form.diabetes === "yes" ? orNull(form.onmeds_diabetes) : null,
                high_cholesterol: orNull(form.high_cholesterol),
                cholesterol_on_meds:
                    form.high_cholesterol === "yes" ? orNull(form.onmeds_cholesterol) : null,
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
                exercise_frequency:
                    form.exercise === "yes" ? orNull(form.freqex) : null,
                balanced_diet: orNull(form.balanced_diet),
                sleeps_6_hours: orNull(form.sleeps_6_hours),
            })
            .eq("assessment_id", assessmentId);
        if (raErr) throw raErr;

        // 3. Replace supplements.
        const { error: delSuppErr } = await supabase
            .from("philpen_supplements")
            .delete()
            .eq("risk_assessment_id", assessmentId);
        if (delSuppErr) throw delSuppErr;

        const { data: { user } } = await supabase.auth.getUser();
        const userId = user?.id ?? originalAssessedBy ?? null;

        const monthToDate = (month: string): Date | null => {
            const idx = MONTH_OPTIONS.findIndex((m) => m.value === month);
            return idx === -1 ? null : new Date(Date.UTC(new Date().getFullYear(), idx, 1));
        };

        const supplements: any[] = [];
        const collect = (supplement: string, rows: MedRow[]) => {
            for (const row of rows) {
                const dateGiven = monthToDate(row.month);
                if (!dateGiven) continue;
                for (const [providedBy, amount] of [
                    ["pbf", row.pbf],
                    ["oop", row.oop],
                ] as const) {
                    if (amount === "") continue;
                    supplements.push({
                        risk_assessment_id: assessmentId,
                        supplement,
                        provided_by: providedBy,
                        tablets: amount,
                        date_given: dateGiven,
                        created_by: userId,
                    });
                }
            }
        };
        collect("Antihypertensive", htnMeds);
        collect("Antidiabetic", diabMeds);

        if (supplements.length) {
            const { error: suppErr } = await supabase
                .from("philpen_supplements")
                .insert(supplements);
            if (suppErr) throw suppErr;
        }

        // 4. Replace lab results.
        const { error: delLabErr } = await supabase
            .from("lab_results")
            .delete()
            .eq("assessment_id", assessmentId);
        if (delLabErr) throw delLabErr;

        const testDate =
            form.htn_status === "Newly Diagnosed"
                ? form.htn_dx_date2
                : form.htn_status === "Known Hypertensive"
                    ? form.htn_dx_date1
                    : "";

        // Diabetes result: use the computed value if the user entered readings,
        // otherwise preserve the stored result.
        const diabValue = bsFieldsTouched ? orNull(computedDiab) : storedDiab.value;
        const diabText = bsFieldsTouched
            ? orNull(computedDiab === "1" ? "Positive" : computedDiab === "0" ? "Negative" : "")
            : storedDiab.text;

        const labRows = [
            {
                assessment_id: assessmentId,
                test_type: "hypertension",
                result_value: orNull(htnResult),
                result_text: orNull(
                    htnResult === "1" ? "Positive" : htnResult === "0" ? "Negative" : ""
                ),
                test_date: orNull(testDate),
                created_by: userId,
            },
            {
                assessment_id: assessmentId,
                test_type: "diabetes",
                result_value: diabValue,
                result_text: diabText,
                test_date: null,
                created_by: userId,
            },
        ];

        const { error: labErr } = await supabase.from("lab_results").insert(labRows);
        if (labErr) throw labErr;

        // Keep the shown result in sync if readings were updated.
        if (bsFieldsTouched) {
            setStoredDiab({ value: diabValue, text: diabText });
        }

        // 5. Replace BP readings.
        const { error: delBpErr } = await supabase
            .from("bp_readings")
            .delete()
            .eq("assessment_id", assessmentId);
        if (delBpErr) throw delBpErr;

        const bpRows: any[] = [
            {
                reading_no: 1,
                systolic: form.htn_sys1,
                diastolic: form.htn_dia1,
                assessment_id: assessmentId,
                created_by: userId,
            },
        ];
        if (form.htn_status === "Newly Diagnosed") {
            bpRows.push({
                reading_no: 2,
                systolic: form.htn_sys2,
                diastolic: form.htn_dia2,
                assessment_id: assessmentId,
                created_by: userId,
            });
        }
        const { error: bpErr } = await supabase.from("bp_readings").insert(bpRows);
        if (bpErr) throw bpErr;
    }

    /* -------------------------------------------------------------- */
    /* UI                                                              */
    /* -------------------------------------------------------------- */

    const total = PARTS.length;
    const pad = (n: number) => String(n).padStart(1, "0");

    function goTo(id: number) {
        setActive(id);
    }

    const issues = collectIssues();

    const [d, setD] = useState<Date>();
    useEffect(() => {
        startTransition(() => setD(new Date()));
    }, []);
    const todayISO = d
        ? `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`
        : undefined;

    if (loading) {
        return (
            <div className="fixed inset-x-0 bottom-0 top-[48px] flex items-center justify-center bg-gradient-to-t from-blue-200 to-white">
                <div className="text-center">
                    <HeartPulse className="mx-auto h-10 w-10 animate-pulse text-blue-500" />
                    <p className="mt-3 text-sm text-slate-600">Loading assessment…</p>
                </div>
            </div>
        );
    }

    if (loadError) {
        return (
            <div className="fixed inset-x-0 bottom-0 top-[48px] flex items-center justify-center bg-gradient-to-t from-blue-200 to-white p-6">
                <div className="max-w-md rounded-lg border border-red-300 bg-red-50 p-6 text-red-800">
                    <p className="font-semibold">Could not load assessment</p>
                    <p className="mt-2 text-sm">{loadError}</p>
                    <button
                        onClick={() => router.back()}
                        className="mt-4 rounded-lg border border-red-400 px-4 py-2 text-sm font-medium text-red-700 hover:bg-red-100"
                    >
                        Go back
                    </button>
                </div>
            </div>
        );
    }

    const indicator = (
        <>
            <div
                className={`mt-3 rounded-lg border p-3 text-sm ${
                    issues.length
                        ? "border-red-300 bg-red-50 text-red-800"
                        : "border-emerald-300 bg-emerald-50 text-emerald-800"
                }`}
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

            {saveMessage && (
                <div
                    role="status"
                    aria-live="polite"
                    className={`mt-3 rounded-lg border p-3 text-sm ${
                        saveErrors.length
                            ? "border-red-300 bg-red-50 text-red-800"
                            : "border-emerald-300 bg-emerald-50 text-emerald-800"
                    }`}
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
                    footer={`Editing assessment #${assessmentId} — patient identity fields are locked`}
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
                            className="h-full rounded-full bg-blue-500 transition-all duration-500 ease-in-out"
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
                                        className={`flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-left text-sm ${
                                            active === p.id
                                                ? "bg-blue-500 font-semibold text-white"
                                                : "text-slate-600 hover:bg-blue-300"
                                        }`}
                                    >
                                        {IconComponent && <IconComponent className="h-4 w-4 shrink-0" />}
                                        <span className="text-nowrap">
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

            <div className="flex min-h-0 flex-1 flex-col md:row-start-2">
                <div className="mb-3 md:hidden">{indicator}</div>
                <section className="no-scrollbar min-h-0 flex-1 space-y-4 overflow-y-auto px-4 pb-6 md:px-6 md:pb-4">
                    {PARTS.map((p) => {
                        const open = active === p.id;
                        return (
                            <article
                                key={p.id}
                                onFocusCapture={() => setActive(p.id)}
                                className={`flex flex-col overflow-hidden rounded-xl border bg-white ${
                                    open ? "min-h-0 flex-1 border-slate-600" : "shrink-0 border-slate-400"
                                }`}
                            >
                                <button
                                    type="button"
                                    onClick={() => goTo(p.id)}
                                    aria-expanded={open}
                                    className={`flex w-full shrink-0 items-center gap-2 px-4 py-2 text-left ${
                                        open ? "bg-[#2474C6] text-white" : "bg-slate-200"
                                    }`}
                                >
                                    <span
                                        className={`flex h-7 w-7 items-center justify-center rounded-md px-2 text-xs font-semibold ${
                                            open ? "bg-white bg-opacity-20" : "bg-slate-300"
                                        }`}
                                    >
                                        {pad(p.id)}
                                    </span>
                                    <span className="text-sm font-semibold uppercase">{p.heading}</span>
                                    <span className="ml-auto text-xs opacity-70">{p.hint}</span>
                                </button>

                                <div className={`grid transition-all ease-in-out ${open ? "grid-rows-[1fr]" : "grid-rows-[0fr]"}`}>
                                    <div className="h-full min-h-0 overflow-hidden">
                                        <div className="p-5">
                                            {p.id === 1 && (
                                                <>
                                                    <div className="mb-4 rounded-lg border border-amber-300 bg-amber-50 p-3 text-sm text-amber-900">
                                                        Patient identity (name, birth date, sex) is locked
                                                        on this page. Contact details can be updated.
                                                    </div>
                                                    <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-12">
                                                        <Field
                                                            label="Date of Assessment"
                                                            type="date"
                                                            className="col-span-1 sm:col-span-3 lg:col-span-3"
                                                            name="assessment_date"
                                                            value={form.assessment_date}
                                                            onChange={handleChange}
                                                            max={todayISO}
                                                        />

                                                        <Field
                                                            label="Last name"
                                                            className="col-span-2 sm:col-span-1 lg:col-span-4"
                                                            name="last_name"
                                                            value={form.last_name}
                                                            readOnly
                                                        />

                                                        <Field
                                                            label="First name"
                                                            className="col-span-2 sm:col-span-1 lg:col-span-4"
                                                            name="first_name"
                                                            value={form.first_name}
                                                            readOnly
                                                        />

                                                        <Field
                                                            label="Middle Name"
                                                            className="col-span-1 sm:col-span-1 lg:col-span-2"
                                                            name="middle_name"
                                                            value={form.middle_name}
                                                            readOnly
                                                        />

                                                        <Field
                                                            label="Suffix"
                                                            className="col-span-1 sm:col-span-1 lg:col-span-2"
                                                            name="suffix"
                                                            value={form.suffix}
                                                            readOnly
                                                        />

                                                        <Field
                                                            type="date"
                                                            label="Date of birth"
                                                            className="col-span-1 sm:col-span-1 lg:col-span-3"
                                                            name="birth_date"
                                                            value={form.birth_date}
                                                            readOnly
                                                        />

                                                        <Field
                                                            label="Age"
                                                            className="col-span-1 sm:col-span-1 lg:col-span-1"
                                                            value={age}
                                                            readOnly
                                                        />

                                                        <SelectField
                                                            label="Sex"
                                                            className="col-span-1 sm:col-span-1 lg:col-span-2"
                                                            name="sex"
                                                            value={form.sex}
                                                            onChange={() => {}}
                                                            disabled
                                                            options={[
                                                                { value: "Male", label: "Male" },
                                                                { value: "Female", label: "Female" },
                                                            ]}
                                                        />

                                                        <Field
                                                            label="Complete address"
                                                            className="col-span-2 sm:col-span-2 lg:col-span-12"
                                                            name="address"
                                                            value={form.address}
                                                            onChange={handleChange}
                                                        />

                                                        <Field
                                                            label="Contact Number"
                                                            placeholder="09XXXXXXXXX"
                                                            className="col-span-1 sm:col-span-2 lg:col-span-3"
                                                            name="contact_number"
                                                            value={form.contact_number}
                                                            inputMode="numeric"
                                                            maxLength={11}
                                                            onChange={handleChange}
                                                            onBlur={handleBlur}
                                                            error={errorFor("contact_number")}
                                                        />

                                                        <Field
                                                            label="Height (cm)"
                                                            className="col-span-1 sm:col-span-1 lg:col-span-2"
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
                                                            className="col-span-1 sm:col-span-1 lg:col-span-2"
                                                            name="weight_kg"
                                                            value={form.weight_kg}
                                                            inputMode="decimal"
                                                            placeholder="Above 30"
                                                            onChange={handleChange}
                                                            onBlur={handleBlur}
                                                            error={errorFor("weight_kg")}
                                                        />
                                                    </div>
                                                </>
                                            )}

                                            {p.id === 2 && (
                                                <div className="space-y-4">
                                                    <div className="min-w-0 space-y-3 rounded-md bg-[#e1f0fb]/70 p-3 sm:p-4">
                                                        <div className="flex items-center gap-2">
                                                            <Cross className="h-6 w-6 shrink-0 fill-[#1677E8] text-[#1677E8]" />
                                                            <h1 className="text-sm font-semibold">Medical History</h1>
                                                            <hr className="border-black/30" />
                                                        </div>

                                                        <div className="grid min-w-0 grid-cols-1 items-end gap-x-6 gap-y-5 sm:grid-cols-2">
                                                            <RadioField
                                                                label="History of heart attack"
                                                                name="hxheartattack"
                                                                value={form.hxheartattack}
                                                                className="w-full min-w-0"
                                                                onChange={handleChange}
                                                                options={YES_NO}
                                                            />

                                                            <RadioField
                                                                label="History of heart attack in first degree relative"
                                                                name="hxheartattackfamily"
                                                                value={form.hxheartattackfamily}
                                                                className="w-full min-w-0"
                                                                onChange={handleChange}
                                                                options={YES_NO}
                                                            />

                                                            <RadioField
                                                                label="Hypertension"
                                                                name="hypertension"
                                                                value={form.hypertension}
                                                                className="w-full min-w-0"
                                                                onChange={handleChange}
                                                                options={YES_NO_UNSURE}
                                                            />

                                                            <DependentGroup disabled={form.hypertension !== "yes"}>
                                                                <RadioField
                                                                    label="If yes, taking medications?"
                                                                    name="onmeds_hypertension"
                                                                    value={form.onmeds_hypertension}
                                                                    className="w-full min-w-0"
                                                                    onChange={handleChange}
                                                                    options={YES_NO}
                                                                />
                                                            </DependentGroup>

                                                            <RadioField
                                                                label="Diabetes mellitus"
                                                                name="diabetes"
                                                                value={form.diabetes}
                                                                className="w-full min-w-0"
                                                                onChange={handleChange}
                                                                options={YES_NO_UNSURE}
                                                            />

                                                            <DependentGroup disabled={form.diabetes !== "yes"}>
                                                                <RadioField
                                                                    label="If yes, taking medications?"
                                                                    name="onmeds_diabetes"
                                                                    value={form.onmeds_diabetes}
                                                                    className="w-full min-w-0"
                                                                    onChange={handleChange}
                                                                    options={YES_NO}
                                                                />
                                                            </DependentGroup>

                                                            <RadioField
                                                                label="High cholesterol"
                                                                name="high_cholesterol"
                                                                value={form.high_cholesterol}
                                                                className="w-full min-w-0"
                                                                onChange={handleChange}
                                                                options={YES_NO_UNSURE}
                                                            />

                                                            <DependentGroup disabled={form.high_cholesterol !== "yes"}>
                                                                <RadioField
                                                                    label="If yes, taking medications?"
                                                                    name="onmeds_cholesterol"
                                                                    value={form.onmeds_cholesterol}
                                                                    className="w-full min-w-0"
                                                                    onChange={handleChange}
                                                                    options={YES_NO}
                                                                />
                                                            </DependentGroup>
                                                        </div>
                                                    </div>

                                                    <div className="min-w-0 space-y-3 rounded-md bg-[#e1f0fb]/70 p-3 sm:p-4">
                                                        <div className="flex items-center gap-2">
                                                            <HeartPulse className="h-6 w-6 shrink-0 text-[#1677E8]" />
                                                            <h1 className="text-sm font-semibold">Lifestyle &amp; Vitals</h1>
                                                            <hr className="border-black/30" />
                                                        </div>

                                                        <div className="grid min-w-0 grid-cols-1 items-start gap-x-6 gap-y-5 sm:grid-cols-2">
                                                            <h1 className="col-span-full font-semibold">
                                                                Blood pressure (with use of digital device)
                                                            </h1>

                                                            <Field
                                                                label="Blood pressure 1st Reading"
                                                                name="bp1streading"
                                                                className="w-full min-w-0"
                                                                value={form.bp1streading}
                                                                onChange={handleChange}
                                                            />

                                                            <Field
                                                                label="Blood pressure 2nd Reading"
                                                                name="bp2ndreading"
                                                                className="w-full min-w-0"
                                                                value={form.bp2ndreading}
                                                                onChange={handleChange}
                                                            />

                                                            <hr className="col-span-full border-gray-300" />
                                                            <div className="col-span-full flex items-center gap-2">
                                                                <Cigarette className="h-6 w-6 shrink-0 text-[#1677E8]" />
                                                                <h1 className="col-span-full font-semibold">Smoking History</h1>
                                                            </div>

                                                            <RadioField
                                                                labelClassName={TWO_LINE_LABEL}
                                                                label="Current smoker"
                                                                name="currentsmoker"
                                                                className="w-full min-w-0"
                                                                value={form.currentsmoker}
                                                                onChange={handleChange}
                                                                options={YES_NO}
                                                            />

                                                            <DependentGroup
                                                                disabled={
                                                                    form.currentsmoker !== "yes" && form.formersmoker !== "yes"
                                                                }
                                                            >
                                                                <RadioField
                                                                    labelClassName={TWO_LINE_LABEL}
                                                                    label="If yes, how many years smoking?"
                                                                    name="durationsmoking"
                                                                    className="w-full min-w-0"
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
                                                                className="w-full min-w-0"
                                                                value={form.formersmoker}
                                                                onChange={handleChange}
                                                                options={YES_NO}
                                                            />

                                                            <DependentGroup
                                                                disabled={
                                                                    form.currentsmoker !== "yes" && form.formersmoker !== "yes"
                                                                }
                                                            >
                                                                <RadioField
                                                                    labelClassName={TWO_LINE_LABEL}
                                                                    label="Type of nicotine product consumed"
                                                                    name="nicotine_type"
                                                                    className="w-full min-w-0"
                                                                    value={form.nicotine_type}
                                                                    onChange={handleChange}
                                                                    options={[
                                                                        { value: "vape", label: "Vape" },
                                                                        { value: "tobacco", label: "Tobacco" },
                                                                        { value: "both", label: "Both" },
                                                                    ]}
                                                                />
                                                            </DependentGroup>

                                                            <hr className="col-span-full border-gray-300" />
                                                            <div className="col-span-full flex items-center gap-2">
                                                                <Groceries className="h-6 w-6 shrink-0 text-[#1677E8]" />
                                                                <h1 className="col-span-full font-semibold">Lifestyle &amp; Diet</h1>
                                                            </div>

                                                            <RadioField
                                                                labelClassName={TWO_LINE_LABEL}
                                                                label="Physical exercise?"
                                                                name="exercise"
                                                                className="w-full min-w-0"
                                                                value={form.exercise}
                                                                onChange={handleChange}
                                                                options={YES_NO}
                                                            />

                                                            <DependentGroup disabled={form.exercise !== "yes"}>
                                                                <RadioField
                                                                    labelClassName={TWO_LINE_LABEL}
                                                                    label="How often is physical exercise done?"
                                                                    name="freqex"
                                                                    className="w-full min-w-0"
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
                                                                className="w-full min-w-0"
                                                                value={form.balanced_diet}
                                                                onChange={handleChange}
                                                                options={YES_NO}
                                                            />

                                                            <RadioField
                                                                labelClassName={TWO_LINE_LABEL}
                                                                label="Do you sleep >6 hours per day?"
                                                                name="sleeps_6_hours"
                                                                className="w-full min-w-0"
                                                                value={form.sleeps_6_hours}
                                                                onChange={handleChange}
                                                                options={YES_NO}
                                                            />

                                                            <RadioField
                                                                labelClassName={TWO_LINE_LABEL}
                                                                label="Intake of >1 standard alcoholic drink per day?"
                                                                name="heavy_alcohol"
                                                                className="w-full min-w-0"
                                                                value={form.heavy_alcohol}
                                                                onChange={handleChange}
                                                                options={YES_NO}
                                                            />
                                                        </div>
                                                    </div>

                                                    <div className="col-span-12 grid grid-cols-12 gap-4 rounded-md bg-[#e1f0fb]/70 p-3 uppercase sm:p-4">
                                                        <div className="col-span-12 flex items-center gap-2 border-b border-slate-300 pb-1.5">
                                                            <ClipboardPenLine className="h-6 w-6 shrink-0 text-blue-600" />
                                                            <h1 className="text-sm font-bold normal-case tracking-wide text-slate-800">
                                                                Screening and Medicine Provision
                                                            </h1>
                                                        </div>

                                                        <div className="col-span-12 grid grid-cols-12 gap-4">
                                                            <div className="col-span-12 flex items-center gap-2 pb-1.5">
                                                                <h1 className="text-base font-bold normal-case tracking-wide text-slate-800">
                                                                    Hypertension
                                                                </h1>
                                                            </div>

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

                                                            <div className="col-span-12 grid grid-cols-12 gap-4">
                                                                <h2 className="col-span-12 text-sm font-semibold normal-case tracking-wide text-slate-700">
                                                                    1st Reading
                                                                </h2>
                                                                <Field
                                                                    label="Date of Diagnosis"
                                                                    type="date"
                                                                    className="col-span-12 sm:col-span-6 lg:col-span-4"
                                                                    name="htn_dx_date1"
                                                                    max={getTodayISO()}
                                                                    value={form.htn_dx_date1}
                                                                    onChange={handleChange}
                                                                />
                                                                <FieldGroup label="Blood Pressure" className="col-span-12 sm:col-span-6 lg:col-span-4">
                                                                    <Field
                                                                        aria-label="1st reading systolic"
                                                                        placeholder="Sys"
                                                                        className="w-full"
                                                                        name="htn_sys1"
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
                                                                        value={form.htn_dia1}
                                                                        onChange={handleChange}
                                                                        onKeyDown={blockNonDigitKeys}
                                                                        type="number"
                                                                        min="0"
                                                                        step="1"
                                                                    />
                                                                </FieldGroup>
                                                            </div>

                                                            <div className="col-span-12">
                                                                <DependentGroup disabled={form.htn_status !== "Newly Diagnosed"}>
                                                                    <div className="grid grid-cols-12 gap-4">
                                                                        <h2 className="col-span-12 text-sm font-semibold normal-case tracking-wide text-slate-700">
                                                                            2nd Reading
                                                                        </h2>
                                                                        <Field
                                                                            label="Date of Diagnosis"
                                                                            type="date"
                                                                            className="col-span-12 sm:col-span-6 lg:col-span-4"
                                                                            name="htn_dx_date2"
                                                                            max={getTodayISO()}
                                                                            value={form.htn_dx_date2}
                                                                            onChange={handleChange}
                                                                        />
                                                                        <FieldGroup label="Blood Pressure" className="col-span-12 sm:col-span-6 lg:col-span-4">
                                                                            <Field
                                                                                aria-label="2nd reading systolic"
                                                                                placeholder="Sys"
                                                                                className="w-full"
                                                                                name="htn_sys2"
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

                                                            <div className="col-span-12 grid grid-cols-12 items-end gap-4">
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

                                                            <div className="col-span-12 grid grid-cols-12 gap-4 pt-2">
                                                                <h2 className="col-span-12 text-sm font-semibold normal-case tracking-wide text-slate-700">
                                                                    Medication Needed per Month
                                                                </h2>
                                                                <Field
                                                                    label="Initial Needs of Medication"
                                                                    type="text"
                                                                    className="col-span-12 sm:col-span-6 lg:col-span-4"
                                                                    name="initialMedNeeds"
                                                                    value={form.initialMedNeeds}
                                                                    onChange={handleChange}
                                                                    placeholder="Enter initial medication needs..."
                                                                />
                                                                <Field
                                                                    label="Change in Prescription"
                                                                    type="text"
                                                                    className="col-span-12 sm:col-span-6 lg:col-span-4"
                                                                    name="changedPrescription"
                                                                    value={form.changedPrescription}
                                                                    onChange={handleChange}
                                                                    placeholder="Enter changed prescription..."
                                                                />
                                                            </div>

                                                            <MedicationRows
                                                                section="htn"
                                                                medLabel="AntiHypertensive Medication"
                                                                rows={htnMeds}
                                                                onChange={(id, patch) => updateMedRow(setHtnMeds, id, patch)}
                                                                onAdd={() => addMedRow(setHtnMeds)}
                                                                onRemove={(id) => removeMedRow(setHtnMeds, id)}
                                                                bothRequiresOop
                                                            />
                                                        </div>

                                                        <div className="col-span-12 grid grid-cols-12 gap-4 pt-2">
                                                            <div className="col-span-12 flex items-center gap-2 border-t border-slate-300 pb-1.5 pt-4">
                                                                <h1 className="text-base font-bold normal-case tracking-wide text-slate-800">
                                                                    Type 2 Diabetes Mellitus
                                                                </h1>
                                                            </div>

                                                            <h2 className="col-span-12 text-sm font-semibold normal-case tracking-wide text-slate-700">
                                                                Blood Sugar Level
                                                            </h2>

                                                            <div className="col-span-12 rounded-md border border-amber-300 bg-amber-50 p-2 text-xs normal-case text-amber-900">
                                                                Individual blood sugar readings aren't stored
                                                                separately. The current result is shown below;
                                                                re-enter readings to update it.
                                                            </div>

                                                            <div className="col-span-12 grid grid-cols-1 gap-4 lg:col-span-8">
                                                                <BloodSugarReading n={1} label="1st Reading" form={form} onChange={handleChange} />
                                                                <BloodSugarReading n={2} label="Confirmatory Repeat" form={form} onChange={handleChange} />
                                                            </div>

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

                                                            <div className="col-span-12 grid grid-cols-12 gap-4">
                                                                <ComputedField
                                                                    label="Result"
                                                                    value={displayedDiab}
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

                <footer className="flex flex-col-reverse gap-3 border-t border-[#e2ded2] px-4 py-3 sm:flex-row sm:items-center sm:justify-between sm:px-6 sm:py-4">
                    <button
                        className="w-full rounded-lg border border-slate-400 px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-100 sm:w-auto"
                        onClick={() => router.back()}
                    >
                        Back
                    </button>
                    <div className="flex w-full gap-3 sm:w-auto">
                        <button
                            className="w-full rounded-lg bg-blue-500 px-4 py-2 text-sm font-medium text-white hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-50 disabled:hover:bg-blue-700 sm:w-auto"
                            onClick={handleSaveEntry}
                            disabled={isSaving}
                        >
                            {isSaving ? "Saving..." : "Save changes"}
                        </button>
                    </div>
                </footer>
            </div>
        </div>
    );
}