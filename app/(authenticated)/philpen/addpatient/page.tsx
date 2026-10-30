"use client";
// import { DatePicker } from "@/components/ui/date-picker";
import { Checkbox } from "@radix-ui/react-checkbox";
import { DropdownMenu } from "@radix-ui/react-dropdown-menu";
import { propagateServerField } from "next/dist/server/lib/render-server";

import React, { useMemo, useRef, useState } from "react";
import { createClient } from "@/lib/supabase/client";
import DatabaseInterface, { Data } from "@/lib/utils/db/DatabaseInterface"
import SupabaseDB from "@/lib/utils/db/SupabaseDB"
import AuthenticationInterface from "@/lib/utils/auth/AuthenticationInterface";
import SupabaseAuth from "@/lib/utils/auth/SupabaseAuth";
// import PhilPenHelpers from "@/lib/services/philpen";

const supabase = createClient();
const db: DatabaseInterface = new SupabaseDB(supabase);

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
        hint: "No., name, address, birth date, sex",
    },
    {
        id: 2,
        title: "PhilPEN risk assessment",
        heading: "PhilPEN risk assessment",
        hint: "Risk factors, BP, BMI",
    },

];

function Field({
    label,
    className = "",
    ...props
}: { label: string } & React.InputHTMLAttributes<HTMLInputElement>) {
    return (
        <label className={`flex flex-col gap-1 ${className}`}>
            <span className="text-xs font-medium uppercase text-black/70">{label}</span>
            <input
                {...props}
                className="h-10 rounded-lg border border-slate-400 px-2"
            />
        </label>
    );
}

function Select_Field({
    label,
    className = "",
    options,
    ...props
}: {
    label: string;
    options: { value: string; label: string }[];
} & React.SelectHTMLAttributes<HTMLSelectElement>) {
    return (
        <label className={`flex flex-col gap-1 ${className}`}>
            <span className="text-xs font-medium uppercase">{label}</span>
            <select
                {...props}
                className="h-10 rounded-lg border border-slate-400 bg-white"
            >
                <option disabled hidden value="">--</option>
                {options.map((opt) => (
                    <option key={opt.value} value={opt.value}>
                        {opt.label}
                    </option>
                ))}
            </select>
        </label>
    );
}

function Radio_Field({
    label,
    className = "",
    options,
    value,
    ...props
}: {
    label: string;
    options: { value: string; label: string }[];
} & React.InputHTMLAttributes<HTMLInputElement>) {
    return (
        <div role="radiogroup" className={`flex flex-col gap-1 ${className}`}>
            <span className="text-xs font-medium uppercase">{label}</span>
            <div className="flex flex-wrap items-center gap-2">
                {options.map((opt) => (
                    <label key={opt.value} className="cursor-pointer">
                        <input
                            {...props}
                            type="radio"
                            value={opt.value}
                            checked={value === opt.value}
                            className="peer sr-only"
                        />
                        <span
                            className="
                                flex min-h-8 min-w-11 items-center justify-center px-4
                                rounded-md border-2 border-gray-400 bg-white text-sm
                                transition-all duration-200
                                peer-checked:border-blue-600 peer-checked:bg-blue-600 peer-checked:text-white
                                peer-focus-visible:ring-2 peer-focus-visible:ring-blue-300
                            "
                        >
                            {opt.label}
                        </span>
                    </label>
                ))}
            </div>
        </div>
    );
}

// Field data for Form
const EMPTY_FIELDS = {
    //Patient Info
    assessment_date: "",
    patient_no: "",
    family_serial_no: "",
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

    //Risk Assessment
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
    harddrinker: "",
    exercise: "",
    freqex: "",
    balanced_diet: "",
    sleep_6_hours: "",
    hba1c: "",
    fbs: "",
    total_cholesterol_12m: "",
    ldl: "",
    hdl: "",
    microalbuminuria: ""
}

export default function AddPatientPhilPEN() {
    const [active, setActive] = useState(1);

    const [form, setForm] = useState(EMPTY_FIELDS);

    const age = useMemo(() => {
        if (!form.birth_date) return "";

        // Parse "YYYY-MM-DD" manually to avoid timezone shifts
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

    function getBMI() {
        let h = form.height_cm;
        let w = new Number(form.weight_kg);

    }

    function handleChange(
        e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>
    ) {
        const { name, value } = e.target;
        setForm((prev) => ({ ...prev, [name]: value }));
    }

    const total = PARTS.length;
    const pad = (n: number) => String(n).padStart(1, "0");

    // click on sidebar item or card header: open that partw
    function goTo(id: number) {
        setActive(id);
    }

    // test func only

    //List w/ Limit using rpc
    async function patientList(limit: number) {
        console.log(limit);

        const db: DatabaseInterface = new SupabaseDB(supabase);
        const { data: rdata, error: rerror } = await (db as SupabaseDB).rpc(
            "get_patients",
            {
                p_limit: limit,
                p_offset: 0,
            }
        );

        /*
        const { data, error } = await supabase.rpc('get_patients', {
            p_limit: limit,
            p_offset: 0,
        });
        */

        console.log(rdata);

        if (rerror) {
            console.log(rerror);
            return [];
        }

        return rdata ?? [];
    }

    //Get single patient by id using rpc
    async function getPatient(id: number) {
        const db: DatabaseInterface = new SupabaseDB(supabase);
        const { count, data, error } = await (db as SupabaseDB).rpc('exists_in_patients',
            {
                p_first_name: form.first_name,
                p_middle_name: form.middle_name,
                p_lastname: form.last_name,
                p_suffix: form.suffix,
                p_sex: form.sex,    
                p_birth_date: form.birth_date,
            },
        {
            count: "exact"
        });

        console.log(data);

        if (error) {
            console.log(error);
            return [];
        }

        return data ?? [];
    }

    async function insertPatient() {
        const db: DatabaseInterface = new SupabaseDB(supabase);

        const { data: patientId, error } = await (db as SupabaseDB).rpc('insert_someone', {
            p_first_name: form.first_name,
            p_last_name: form.last_name,
            p_middle_name: form.middle_name,
            p_birth_date: form.birth_date,
            p_sex: form.sex,
            p_contact_number: form.contact_number,
            p_address: form.address
        });
        
        if (error) {
            console.log(error);
            return [];
        }
        console.log(patientId);
    }

    /////////////////////////////////end of test
    async function submitFieldData() {
        const supabase = createClient();
        const db: DatabaseInterface = new SupabaseDB(supabase);

        let patientId;

        // Check if Patient exists in records
        const { data: checkData, count: checkCount, error: checkErr }: Data = await db.select(
            "patients",
            "patient_id",
            [{
                target: "first_name",
                operator: "eq",
                value: form.first_name
            }, {
                target: "last_name",
                operator: "eq",
                value: form.last_name
            }, {
                target: "birth_date",
                operator: "eq",
                value: form.birth_date
            }],
            {
                count: "exact",
                head: false
            }
        );

        if (checkErr) {
            console.log(checkErr);
        }

        // Patient does not exist in global patient db
        // Add them to the global patient db

        if (!(checkCount as number > 0)) {
            // Patient Info
            const { error: patientErr, data: patientData } = await db.insert(
                "patients",
                {
                    first_name: form.first_name,
                    middle_name: form.middle_name,   // To be fixed
                    last_name: form.last_name,
                    birth_date: form.birth_date,
                    sex: form.sex,
                    address: form.address
                },
                true
            );

            patientId = (patientData as { patient_id: number }[])[0].patient_id;

            if (process.env.NODE_ENV === "development") console.log(`Inserted patient data: ${patientId}`);
            if (patientErr) {
                console.log(`Error: ${patientErr}`);
            }
        }


        // Patient exists in the global patient db
        // Use patient id and make a new record in risk assessments
        // Trial Test 06:45AM:
        //  Test 1 - Existing Patient:
        //  FAIL. UUID getter needed, On Meds fields are not hooked up to their state.
        else {
            patientId = (checkData as { patient_id: number }[])[0].patient_id;
        }
        const auth: AuthenticationInterface = new SupabaseAuth(supabase);
        const userId = await (auth as SupabaseAuth).getUserId();

        if (process.env.NODE_ENV === "development") console.log(userId);

        const { error: riskErr } = await db.insert(
            "risk_assessments",
            {
                patient_id: patientId,                                      // int4, auto
                weight_kg: parseFloat(form.weight_kg),                      // numeric
                height_cm: parseFloat(form.height_cm),                      // numeric
                assessed_by: userId,                                        // UUID, PLEASE REMOVE AFTER TEST
                personal_hx_heart_attack_stroke: form.hxheartattack,
                family_hx_heart_attack_stroke: form.hxheartattackfamily,
                hypertension: form.hypertension,
                hypertension_on_meds: form.onmeds_hypertension,
                diabetes: form.diabetes,
                diabetes_on_meds: form.onmeds_diabetes,
                high_cholesterol: form.high_cholesterol,
                cholesterol_on_meds: form.onmeds_cholesterol,
                currently_smoking: form.currentsmoker,
                smoking_duration: form.durationsmoking,
                former_smoker: form.formersmoker,
                heavy_alcohol: form.harddrinker,
                exercises: form.exercise,
                exercise_frequency: form.freqex,
                balanced_diet: form.balanced_diet,
                sleeps_6_hours: form.sleep_6_hours
            },
            true
        );

        if (riskErr) {
            console.log(riskErr);
        }
    }

    return (
        <div className="fixed inset-x-0 bottom-0 top-[28px] grid grid-cols-1 grid-rows-[auto_auto_1fr] md:grid-cols-[300px_minmax(0,1fr)] md:grid-rows-[auto_1fr] overflow-hidden bg-[#CEE2FF]">
            <header className="px-6 pb-4 pt-6 md:col-span-2">
                <p className="text-xs font-medium uppercase text-[#a24b27]">
                    Add patient · New entry
                </p>
                <h1 className="mt-2 text-4xl font-medium">
                    PhilPEN Risk Assessment
                </h1>
            </header>

            {/* ASIDE: form parts tracker */}
            <aside className="min-h-0 overflow-y-auto px-6 pb-6 ">
                <nav className="rounded-2xl border border-black bg-white p-4">
                    <div className="flex items-center justify-between text-xs font-medium uppercase">
                        <span>Form parts</span>
                        <span>
                            {pad(active)} / {pad(total)}
                        </span>
                    </div>

                    {/* progress bar follows the active part | dunno how to implement the %*/}
                    <div className="mt-3 h-2 overflow-hidden rounded-full bg-slate-200 ">
                        <div
                            className="h-full rounded-full bg-blue-500 transition-all ease-in-out duration-500"
                            style={{ width: `${(active / total) * 100}%` }}
                        />
                    </div>

                    <ul className="mt-4 space-y-1">
                        {PARTS.map((p) => (
                            <li key={p.id}>
                                <button
                                    type="button"
                                    onClick={() => goTo(p.id)}
                                    className={`flex w-full items-center rounded-lg px-3 py-2.5 text-left text-sm ${active === p.id
                                        ? "bg-blue-600 font-semibold text-white"
                                        : "text-slate-600 hover:bg-blue-200"
                                        }`}
                                >
                                    {pad(p.id)} · {p.title}
                                </button>
                            </li>
                        ))}
                    </ul>
                </nav>
            </aside>

            <div className="flex h-full min-h-0 flex-col">
                <section className="flex min-h-0 flex-1 flex-col gap-4 overflow-hidden px-6 pb-6">
                    {PARTS.map((p) => {
                        const open = active === p.id;
                        return (
                            <article
                                key={p.id}
                                onFocusCapture={() => setActive(p.id)}
                                className={`flex flex-col overflow-hidden rounded-xl border bg-white ${open ? "min-h-0 flex-1 border-slate-600" : "shrink-0 border-slate-400"}`}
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
                                    <span className="ml-auto text-xs opacity-70">{p.hint}</span>
                                </button>

                                <div className={`grid min-h-0 transition-all ease-in-out duration-500 ${open ? "flex-1 grid-rows-[1fr]" : "grid-rows-[0fr]"}`}>
                                    <div className="min-h-0 overflow-y-auto">
                                        <div className="p-5">
                                            {p.id === 1 && (
                                                <div className="grid grid-cols-12 gap-4">
                                                    <Field label="Date of Assessment" type="date" className="col-span-4 truncate" name="assessment_date" value={form.assessment_date} onChange={handleChange} />
                                                    <Field label="No." className="col-span-2 hidden" name="patient_no" value={form.patient_no} onChange={handleChange} />
                                                    <Field label="Family serial no." className="col-span-3" name="family_serial_no" value={form.family_serial_no} onChange={handleChange} />
                                                    <div className="col-span-5" />
                                                    <Field label="Last name" className="col-span-5" name="last_name" value={form.last_name} onChange={handleChange} />
                                                    <Field label="First name" className="col-span-5" name="first_name" value={form.first_name} onChange={handleChange} />
                                                    <Field label="M.I." className="col-span-2" name="middle_name" value={form.middle_name} onChange={handleChange} />
                                                    <Field label="Suffix" className="col-span-2" name="suffix" value={form.suffix} onChange={handleChange} />
                                                    <Field label="Complete address" className="col-span-12" name="address" value={form.address} onChange={handleChange} />
                                                    <Field label="Date of birth" type="date" className="col-span-2" name="birth_date" value={form.birth_date} onChange={handleChange} />
                                                    <Field label="Age" className="col-span-1" value={age} readOnly />
                                                    <Field label="Contact Number" className="col-span-2" name="contact_number" value={form.contact_number} onChange={handleChange} />
                                                    <Select_Field label="Sex" className="col-span-1" name="sex" value={form.sex} onChange={handleChange}
                                                        options={[
                                                            { value: "Male", label: "Male" },
                                                            { value: "Female", label: "Female" },
                                                        ]}
                                                    />
                                                    <Field label="Height (cm)" className="col-span-2 text-nowrap" name="height_cm" value={form.height_cm} onChange={handleChange} />
                                                    <Field label="Weight (kg)" className="col-span-2 text-nowrap" name="weight_kg" value={form.weight_kg} onChange={handleChange} />
                                                </div>
                                            )}

                                            {p.id === 2 && (
                                                <div className="space-y-4">
                                                    <div className="bg-[#f2f3fa] rounded-md py-2 px-3 text-xs font-medium uppercase space-y-2">
                                                        <h1 className="col-span-12 text-sm">Medical History</h1>
                                                        <hr className="border-black/30 py-1" />
                                                        <div className="grid grid-cols-12 gap-x-8 gap-y-5 justify-items">
                                                            <Radio_Field
                                                                label="History of heart attack"
                                                                name="hxheartattack"
                                                                value={form.hxheartattack}
                                                                className="col-span-6"
                                                                onChange={(e) => setForm({ ...form, hxheartattack: e.target.value })}
                                                                options={[
                                                                    { value: "yes", label: "yes" },
                                                                    { value: "no", label: "No" },
                                                                ]}
                                                            />
                                                            <Radio_Field
                                                                label="History of heart attack in first degree relative"
                                                                name="hxheartattack_stroke"
                                                                value={form.hxheartattackfamily}
                                                                className="col-span-6"
                                                                onChange={(e) => setForm({ ...form, hxheartattackfamily: e.target.value })}
                                                                options={[
                                                                    { value: "yes", label: "yes" },
                                                                    { value: "no", label: "No" },
                                                                ]}
                                                            />
                                                            <Radio_Field
                                                                label="Hypertension"
                                                                name="hypertension"
                                                                className="col-span-6 text-nowrap"
                                                                value={form.hypertension}
                                                                onChange={(e) => setForm({ ...form, hypertension: e.target.value })}
                                                                options={[
                                                                    { value: "yes", label: "yes" },
                                                                    { value: "no", label: "NO" },
                                                                    { value: "dont_know", label: "I DON'T KNOW" },
                                                                ]}
                                                            />
                                                            <Radio_Field
                                                                label="If yes, taking medications"
                                                                name="onmeds_heypertension"
                                                                className="col-span-6"
                                                                value={form.onmeds_hypertension}
                                                                onChange={(e) => setForm({ ...form, onmeds_hypertension: e.target.value })}
                                                                options={[
                                                                    { value: "yes", label: "yes" },
                                                                    { value: "no", label: "No" },
                                                                ]}
                                                            />
                                                            <Radio_Field
                                                                label="Diabetes mellitus"
                                                                name="diabetes"
                                                                className="col-span-6 text-nowrap"
                                                                value={form.diabetes}
                                                                onChange={(e) => setForm({ ...form, diabetes: e.target.value })}
                                                                options={[
                                                                    { value: "yes", label: "yes" },
                                                                    { value: "no", label: "NO" },
                                                                    { value: "dont_know", label: "I DON'T KNOW" },
                                                                ]}
                                                            />
                                                            <Radio_Field
                                                                label="If yes, taking medications"
                                                                name="onmeds_diabetes"
                                                                className="col-span-6"
                                                                value={form.onmeds_diabetes}
                                                                onChange={(e) => setForm({ ...form, onmeds_diabetes: e.target.value })}
                                                                options={[
                                                                    { value: "yes", label: "yes" },
                                                                    { value: "no", label: "No" },
                                                                ]}
                                                            />
                                                            <Radio_Field
                                                                label="High cholesterol"
                                                                name="high_cholesterol"
                                                                className="col-span-6 text-nowrap"
                                                                value={form.high_cholesterol}
                                                                onChange={(e) => setForm({ ...form, high_cholesterol: e.target.value })}
                                                                options={[
                                                                    { value: "yes", label: "yes" },
                                                                    { value: "no", label: "NO" },
                                                                    { value: "dont_know", label: "I DON'T KNOW" },
                                                                ]}
                                                            />
                                                            <Radio_Field
                                                                label="If yes, taking medications"
                                                                name="onmeds_cholesterol"
                                                                className="col-span-6"
                                                                value={form.onmeds_cholesterol}
                                                                onChange={(e) => setForm({ ...form, onmeds_cholesterol: e.target.value })}
                                                                options={[
                                                                    { value: "yes", label: "yes" },
                                                                    { value: "no", label: "No" },
                                                                ]}
                                                            />
                                                        </div>
                                                    </div>

                                                    <div className="bg-[#f2f3fa] rounded-md py-2 px-3 text-xs font-medium uppercase space-y-2">
                                                        <h1 className="col-span-12 text-sm">Lifestyle & Vitals</h1>
                                                        <hr className="border-black/30 py-1" />
                                                        <div className="grid grid-cols-12 md:grid-cols-12 gap-4 divide-x divide-gray-300">
                                                            <h1 className="col-span-12">Blood pressure (with use of digital device)</h1>
                                                            <Field
                                                                label="Blood pressure 1st Reading"
                                                                name="bp1streading"
                                                                className="col-span-6"
                                                                value={form.bp1streading}
                                                                onChange={(e) => setForm({ ...form, bp1streading: e.target.value })}
                                                            />
                                                            <Field
                                                                label="Blood pressure 2nd Reading"
                                                                name="bp2ndreading"
                                                                className="col-span-6"
                                                                value={form.bp2ndreading}
                                                                onChange={(e) => setForm({ ...form, bp2ndreading: e.target.value })}
                                                            />
                                                            <hr className="col-span-12" />
                                                            <h1 className="col-span-12">Smoking History</h1>
                                                            <Radio_Field
                                                                label="Current Smoker"
                                                                name="currentsmoker"
                                                                className="col-span-3"
                                                                value={form.currentsmoker}
                                                                onChange={(e) => setForm({ ...form, currentsmoker: e.target.value })}
                                                                options={[
                                                                    { value: "yes", label: "yes" },
                                                                    { value: "no", label: "No" },
                                                                ]}
                                                            />
                                                            <Radio_Field
                                                                label="If yes, how many years smoking:"
                                                                name="durationsmoking"
                                                                className="col-span-3"
                                                                value={form.durationsmoking}
                                                                onChange={(e) => setForm({ ...form, durationsmoking: e.target.value })}
                                                                options={[
                                                                    { value: "less_than_1_year", label: "less than 1 year" },
                                                                    { value: "1_to_5_years", label: "1 to 5 years" },
                                                                    { value: "more_than_5_years", label: "More Than 5 years" },
                                                                ]}
                                                            />
                                                            <Radio_Field
                                                                label="Previous smoker but subsequently discontinued:"
                                                                name="formersmoker"
                                                                className="col-span-3"
                                                                value={form.formersmoker}
                                                                onChange={(e) => setForm({ ...form, formersmoker: e.target.value })}
                                                                options={[
                                                                    { value: "yes", label: "yes" },
                                                                    { value: "no", label: "No" },
                                                                ]}
                                                            />
                                                            <Radio_Field
                                                                label="Intake of >1 standard alcoholic drink per day?"
                                                                name="harddrinker"
                                                                className="col-span-3"
                                                                value={form.harddrinker}
                                                                onChange={(e) => setForm({ ...form, harddrinker: e.target.value })}
                                                                options={[
                                                                    { value: "yes", label: "yes" },
                                                                    { value: "no", label: "No" },
                                                                ]}
                                                            />
                                                            <hr className="col-span-12" />
                                                            <h1 className="col-span-12">Lifestyle & Diet</h1>
                                                            <Radio_Field
                                                                label="Physical exercise?:"
                                                                name="exercise"
                                                                className="col-span-3"
                                                                value={form.exercise}
                                                                onChange={(e) => setForm({ ...form, exercise: e.target.value })}
                                                                options={[
                                                                    { value: "yes", label: "yes" },
                                                                    { value: "no", label: "No" },
                                                                ]}
                                                            />
                                                            <Radio_Field
                                                                label="How often is physical exercise done?:"
                                                                name="freqex"
                                                                className="col-span-3"
                                                                value={form.freqex}
                                                                onChange={(e) => setForm({ ...form, freqex: e.target.value })}
                                                                options={[
                                                                    { value: "up_to_3_per_week", label: "up to 3 per week" },
                                                                    { value: "3_or_more_per_week", label: "3 or more per week" },
                                                                ]}
                                                            />
                                                            <Radio_Field
                                                                label="Intake of well-balanced diet (vegetables, fruits, meat, fish):?"
                                                                name="balanced_diet"
                                                                className="col-span-3"
                                                                value={form.balanced_diet}
                                                                onChange={(e) => setForm({ ...form, balanced_diet: e.target.value })}
                                                                options={[
                                                                    { value: "yes", label: "yes" },
                                                                    { value: "no", label: "No" },
                                                                ]}
                                                            />
                                                            <Radio_Field
                                                                label="Do you sleep >6 hours per day?"
                                                                name="sleep_6_hours"
                                                                className="col-span-3"
                                                                value={form.sleep_6_hours}
                                                                onChange={(e) => setForm({ ...form, sleep_6_hours: e.target.value })}
                                                                options={[
                                                                    { value: "yes", label: "yes" },
                                                                    { value: "no", label: "No" },
                                                                ]}
                                                            />
                                                        </div>
                                                    </div>

                                                    <div className="bg-[#f2f3fa] rounded-md py-2 px-3 text-xs font-medium uppercase space-y-2">
                                                        <h1 className="col-span-12 text-sm">Laboratory Results</h1>
                                                        <hr className="border-black/30 py-1" />
                                                        <div className="grid grid-cols-12 md:grid-cols-12 gap-4 divide-x divide-gray-300">
                                                            <Field
                                                                label="HbA1c (within the last 3 months)"
                                                                name="hba1c"
                                                                className="col-span-3"
                                                                value={form.hba1c}
                                                                onChange={(e) => setForm({ ...form, hba1c: e.target.value })}
                                                            />
                                                            <Field
                                                                label="FBS (within the last month)"
                                                                name="fbs"
                                                                className="col-span-3"
                                                                value={form.fbs}
                                                                onChange={(e) => setForm({ ...form, fbs: e.target.value })}
                                                            />
                                                            <Field
                                                                label="Total cholesterol (within the last 12 months)"
                                                                name="total_cholesterol_12m"
                                                                className="col-span-3"
                                                                value={form.total_cholesterol_12m}
                                                                onChange={(e) => setForm({ ...form, total_cholesterol_12m: e.target.value })}
                                                            />
                                                            <Field
                                                                label="LDL-cholesterol (within the last 12 months)"
                                                                name="ldl"
                                                                className="col-span-3"
                                                                value={form.ldl}
                                                                onChange={(e) => setForm({ ...form, ldl: e.target.value })}
                                                            />
                                                            <Field
                                                                label="HDL-cholesterol (within the last 12 months)"
                                                                name="hdl"
                                                                className="col-span-3"
                                                                value={form.hdl}
                                                                onChange={(e) => setForm({ ...form, hdl: e.target.value })}
                                                            />
                                                            <Field
                                                                label="Microalbuminuria"
                                                                name="microalbuminuria"
                                                                className="col-span-3"
                                                                value={form.microalbuminuria}
                                                                onChange={(e) => setForm({ ...form, microalbuminuria: e.target.value })}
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


                <footer className="flex bottom-0 items-center justify-between border-t border-[#e2ded2] px-6 py-4">
                    <button className="rounded-lg border border-[#a24b27]/40 px-4 py-2 text-sm font-medium text-[#a24b27] hover:bg-slate-300" onClick={() =>
                        //setForm(EMPTY_FIELDS)
                        getPatient(1)
                    }>
                        Clear form
                    </button>
                    <div className="flex gap-3">
                        <button className="rounded-lg border border-slate-400 bg-white px-4 py-2 text-sm font-medium hover:bg-slate-200" onClick={() => patientList(50)}>
                            Save draft
                        </button>
                        <button className="rounded-lg bg-blue-600 px-4 py-2 text-sm font-medium text-white hover:bg-blue-500" onClick={() => { console.log(form); insertPatient()}}>
                            Save entry
                        </button>
                    </div>
                </footer>
            </div>
        </div>

    );
}