"use client";
import React, { useMemo, useRef, useState } from "react";
import { createClient } from "@/lib/supabase/client";
import DatabaseInterface, { Data } from "@/lib/utils/db/DatabaseInterface";
import SupabaseDB from "@/lib/utils/db/SupabaseDB";
import AuthenticationInterface from "@/lib/utils/auth/AuthenticationInterface";
import SupabaseAuth from "@/lib/utils/auth/SupabaseAuth";
import { Field, SelectField, RadioField } from "@/components/forms/form-fields";
import BannerCard from "@/components/layout/banner-card";
import {FileUser, FileExclamationPoint, HeartPulse, ClipboardPenLine} from "lucide-react";

const supabase = createClient();
const db: DatabaseInterface = new SupabaseDB(supabase);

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


const EMPTY_FIELDS = {
    // Client information
    assessment_date: new Date().toLocaleDateString("en-CA", { timeZone: "Asia/Manila" }),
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
    heavy_alcohol: "",
    exercise: "",
    freqex: "",
    balanced_diet: "",
    sleeps_6_hours: "",

    //Screening
    htn_status: "",
    htn_systolic1: "",
    htn_systolic2: "",
    htn_diastolic1: "",
    htn_diastolic2: "",
    completed_screening_date: "",
    Result: "",
    Medication: "",
    initialMedNeeds: "",
    changedPrescription: "",
    Antihypmed: "",
    PBF: "",
    OOP: "",
    both: "",
    diab_result: "",
    antidiabmed: "",
    diabpbf: "",
    diaboop: "",
    diabboth: "",


}

export default function AddPatientPhilPEN() {
    const [active, setActive] = useState(1);
    const [form, setForm] = useState(EMPTY_FIELDS);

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

    function getBMI() {
        let h = form.height_cm;
        let w = new Number(form.weight_kg);
    }

    function handleChange(
        e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>
    ) {
        const { name, value } = e.target;
        setForm((prev) => {
            const next = { ...prev, [name]: value };

            if (name === "hypertension" && value !== "yes") next.onmeds_hypertension = "";
            if (name === "diabetes" && value !== "yes") next.onmeds_diabetes = "";
            if (name === "high_cholesterol" && value !== "yes") next.onmeds_cholesterol = "";
            if (name === "exercise" && value !== "yes") next.freqex = "";

            if (name === "currentsmoker") {
                if (value !== "yes") next.durationsmoking = "";
                else next.formersmoker = "no";
            }
            if (name === "formersmoker" && value === "yes") {
                next.currentsmoker = "no";
                next.durationsmoking = "";
            }

            return next;

        });
    }


  const total = PARTS.length;
  const pad = (n: number) => String(n).padStart(1, "0");

    function goTo(id: number) {
        setActive(id);
    }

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
        console.log(rdata);
        if (rerror) {
            console.log(rerror);
            return [];
        }
        return rdata ?? [];
    }

    async function getPatient() {
        const db: DatabaseInterface = new SupabaseDB(supabase);
        const { data, error } = await (db as SupabaseDB).rpc('exists_in_patients',
            {
                p_first_name: form.first_name,
                p_middle_name: form.middle_name,
                p_lastname: form.last_name,
                p_suffix: form.suffix,
                p_sex: form.sex,
                p_birth_date: form.birth_date,
            });
        if (error) throw error;
        return Boolean(data?.[0]);
    }

    async function getPatientWithId() {
        const db: DatabaseInterface = new SupabaseDB(supabase);
        const { data, error } = await (db as SupabaseDB).rpc(
            "exists_in_patients_return_id",
            {
                p_first_name: form.first_name.trim(),
                p_middle_name: form.middle_name?.trim() || null,
                p_lastname: form.last_name.trim(),
                p_suffix: form.suffix?.trim() || null,
                p_sex: form.sex,
                p_birth_date: form.birth_date
            }
        )
        if (error) throw error;
        return data ?? null;
    }

    async function insertPatient() {
        const db: DatabaseInterface = new SupabaseDB(supabase);
        const { data: patientId, error } = await (db as SupabaseDB).rpc('insert_someone', {
            p_first_name: form.first_name,
            p_last_name: form.last_name,
            p_middle_name: form.middle_name,
            p_birth_date: form.birth_date,
            p_suffix: form.suffix,
            p_sex: form.sex,
            p_contact_number: form.contact_number,
            p_address: form.address
        });
        if (error) {
            console.log(error);
            return [];
        }
        console.log(patientId);
        return patientId;
    }

    async function submitFieldData() {
        const orNull = (v: string) => (v === "" ? null : v);

        let patientId;
        if ((await getPatient())) {
            patientId = await getPatientWithId();
        }
        else {
            console.log("here")
            patientId = await insertPatient();
        }
        console.log(`supposedly logged into risk ass with patient id: ${patientId}.`);
        console.log(await supabase.auth.getUser())
        const auth: AuthenticationInterface = new SupabaseAuth(supabase);
        const { error: riskErr } = await db.insert(
            "risk_assessments",
            {
                patient_id: parseInt(patientId as unknown as string),
                weight_kg: parseFloat(form.weight_kg),
                height_cm: parseFloat(form.height_cm),
                assessment_date: form.assessment_date,
                assessed_by: await (auth as SupabaseAuth).getUserId(),
                personal_hx_heart_attack_stroke: orNull(form.hxheartattack),
                family_hx_heart_attack_stroke: orNull(form.hxheartattackfamily),
                hypertension: orNull(form.hypertension),
                hypertension_on_meds: form.hypertension === "yes" ? orNull(form.onmeds_hypertension) : null,
                diabetes: orNull(form.diabetes),
                diabetes_on_meds: form.diabetes === "yes" ? orNull(form.onmeds_diabetes) : null,
                high_cholesterol: orNull(form.high_cholesterol),
                cholesterol_on_meds: form.high_cholesterol === "yes" ? orNull(form.onmeds_cholesterol) : null,
                currently_smoking: orNull(form.currentsmoker),
                smoking_duration: form.currentsmoker === "yes" ? orNull(form.durationsmoking) : null,
                former_smoker: orNull(form.formersmoker),
                heavy_alcohol: orNull(form.heavy_alcohol),
                exercises: orNull(form.exercise),
                exercise_frequency: form.exercise === "yes" ? orNull(form.freqex) : null,
                balanced_diet: orNull(form.balanced_diet),
                sleeps_6_hours: orNull(form.sleeps_6_hours)
            },
            true
        );
        if (riskErr) {
            console.log(riskErr);
            return false
        }
        return true
    }

    function getMissingFields() {
        
        const required: (keyof typeof EMPTY_FIELDS)[] = [
            // Client information
            "assessment_date", 
            "last_name", 
            "first_name",
            "address", 
            "birth_date", 
            "contact_number", 
            "sex",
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
        ];

        if (form.hypertension === "yes") required.push("onmeds_hypertension");
        if (form.diabetes === "yes") required.push("onmeds_diabetes");
        if (form.high_cholesterol === "yes") required.push("onmeds_cholesterol");
        if (form.currentsmoker === "yes") required.push("durationsmoking");
        if (form.exercise === "yes") required.push("freqex");


        return required.filter((key) => form[key].trim() === "");
    }

    const missing = getMissingFields();
    const isComplete = missing.length === 0;

    return (
        <div className="fixed inset-x-0 bottom-0 top-[48px] grid w-full grid-cols-1 grid-rows-[auto_1fr] gap-6 overflow-hidden bg-gradient-to-t from-blue-200 to-white p-6 md:grid-cols-[260px_1fr]">
                <div className="col-span-full">
                  <BannerCard
                    img={{ src: "/static/philpen.png", alt: "Philpen Banner" }}
                    icon={<HeartPulse className="h-24 w-24 stroke-1" />}
                    overlayColorClassName="bg-gradient-to-r from-blue-500 via-indigo-300 via-55% to-blue-500/35"
                    header="PhilPEN"
                    headerClassName="text-lg"
                    main="Risk Assessment"
                    mainClassName="text-3xl font-semibold"
                    footer="Assess and evaluate patient cardiovascular disease risk factors"
                    footerClassName="text-lg"
                  />
                </div>

                <aside className="hidden min-h-0 overflow-y-auto md:row-start-2 md:block">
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
                <div className={`mt-3 px-4 overflow-hidden rounded-full text-sm ${!isComplete ? "bg-red-300" : "bg-green-300"}`}>
                    Missing {missing.length} Field(s)
                </div>
            </aside>

            <div className="flex min-h-0 flex-1 flex-col md:row-start-2">
                <section className="min-h-0 flex-1 space-y-4 overflow-y-auto px-4 md:px-6 md:pb-4 pb-6 no-scrollbar">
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

                                <div className={`grid transition-all ease-in-out ${open ? "grid-rows-[1fr]" : "grid-rows-[0fr]"}`}>
                                    <div className="h-full min-h-0 overflow-hidden">
                                        <div className="p-5">
                                            {p.id === 1 && (
                                                <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-12 gap-4">

                                                    <Field
                                                        label="Date of Assessment"
                                                        type="date"
                                                        className="col-span-1 sm:col-span-3 lg:col-span-3"
                                                        name="assessment_date"
                                                        value={form.assessment_date}
                                                        onChange={handleChange}
                                                    />

                                                    <Field
                                                        label="Last name"
                                                        className="col-span-2 sm:col-span-1 lg:col-span-4"
                                                        name="last_name"
                                                        value={form.last_name}
                                                        onChange={handleChange}
                                                    />

                                                    <Field
                                                        label="First name"
                                                        className="col-span-2 sm:col-span-1 lg:col-span-4"
                                                        name="first_name"
                                                        value={form.first_name}
                                                        onChange={handleChange}
                                                    />

                                                    <Field
                                                        label="Middle Name"
                                                        className="col-span-1 sm:col-span-1 lg:col-span-2"
                                                        name="middle_name"
                                                        value={form.middle_name}
                                                        onChange={handleChange}
                                                    />

                                                    <Field
                                                        label="Suffix"
                                                        placeholder = "Jr., Sr., III, etc."
                                                        className="col-span-1 sm:col-span-1 lg:col-span-2"
                                                        name="suffix"
                                                        value={form.suffix}
                                                        onChange={handleChange}
                                                    />

                                                    <Field
                                                        label="Date of birth"
                                                        type="date"
                                                        className="col-span-1 sm:col-span-1 lg:col-span-3"
                                                        name="birth_date"
                                                        value={form.birth_date}
                                                        onChange={handleChange}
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
                                                        onChange={handleChange}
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
                                                        placeholder = "xxx-xxx-xxxx"
                                                        className="col-span-1 sm:col-span-2 lg:col-span-3"
                                                        name="contact_number"
                                                        value={form.contact_number}
                                                        onChange={handleChange}
                                                    />


                                                    <Field
                                                        label="Height (cm)"
                                                        className="col-span-1 sm:col-span-1 lg:col-span-2"
                                                        name="height_cm"
                                                        value={form.height_cm}
                                                        onChange={handleChange}
                                                    />

                                                    <Field
                                                        label="Weight (kg)"
                                                        className="col-span-1 sm:col-span-1 lg:col-span-2"
                                                        name="weight_kg"
                                                        value={form.weight_kg}
                                                        onChange={handleChange}
                                                    />

                                                </div>
                                            )}

                                            {p.id === 2 && (
                                                <div className="space-y-4">

                                                    <>
                                                        {/* MEDICAL HISTORY */}
                                                        <div className="bg-[#e1f0fb]/70 rounded-md p-3 sm:p-4 space-y-3 min-w-0">
                                                            <h1 className="text-sm font-semibold">Medical History</h1>
                                                            <hr className="border-black/30" />

                                                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-6 gap-y-5 min-w-0">

                                                                <RadioField
                                                                    label="History of heart attack"
                                                                    name="hxheartattack"
                                                                    value={form.hxheartattack}
                                                                    className="min-w-0 w-full"
                                                                    onChange={handleChange}
                                                                    options={[
                                                                        { value: "yes", label: "Yes" },
                                                                        { value: "no", label: "No" },
                                                                    ]}
                                                                />

                                                                <RadioField
                                                                    label="History of heart attack in first degree relative"
                                                                    name="hxheartattackfamily"
                                                                    value={form.hxheartattackfamily}
                                                                    className="min-w-0 w-full"
                                                                    onChange={handleChange}
                                                                    options={[
                                                                        { value: "yes", label: "Yes" },
                                                                        { value: "no", label: "No" },
                                                                    ]}
                                                                />

                                                                <RadioField
                                                                    label="Hypertension"
                                                                    name="hypertension"
                                                                    value={form.hypertension}
                                                                    className="min-w-0 w-full"
                                                                    onChange={handleChange}
                                                                    options={[
                                                                        { value: "yes", label: "Yes" },
                                                                        { value: "no", label: "No" },
                                                                        { value: "dont_know", label: "I don't know" },
                                                                    ]}
                                                                />

                                                                <RadioField
                                                                    label="If yes, taking medications?"
                                                                    name="onmeds_hypertension"
                                                                    value={form.onmeds_hypertension}
                                                                    className={`min-w-0 w-full ${form.hypertension === "yes" ? "visible" : "invisible"}`}
                                                                    onChange={handleChange}
                                                                    options={[
                                                                        { value: "yes", label: "Yes" },
                                                                        { value: "no", label: "No" },
                                                                    ]}
                                                                />

                                                                <RadioField
                                                                    label="Diabetes mellitus"
                                                                    name="diabetes"
                                                                    value={form.diabetes}
                                                                    className="min-w-0 w-full"
                                                                    onChange={handleChange}
                                                                    options={[
                                                                        { value: "yes", label: "Yes" },
                                                                        { value: "no", label: "No" },
                                                                        { value: "dont_know", label: "I don't know" },
                                                                    ]}
                                                                />

                                                                <RadioField
                                                                    label="If yes, taking medications?"
                                                                    name="onmeds_diabetes"
                                                                    value={form.onmeds_diabetes}
                                                                    className={`min-w-0 w-full ${form.diabetes === "yes" ? "visible" : "invisible"}`}
                                                                    onChange={handleChange}
                                                                    options={[
                                                                        { value: "yes", label: "Yes" },
                                                                        { value: "no", label: "No" },
                                                                    ]}
                                                                />

                                                                <RadioField
                                                                    label="High cholesterol"
                                                                    name="high_cholesterol"
                                                                    value={form.high_cholesterol}
                                                                    className="min-w-0 w-full"
                                                                    onChange={handleChange}
                                                                    options={[
                                                                        { value: "yes", label: "Yes" },
                                                                        { value: "no", label: "No" },
                                                                        { value: "dont_know", label: "I don't know" },
                                                                    ]}
                                                                />

                                                                <RadioField
                                                                    label="If yes, taking medications?"
                                                                    name="onmeds_cholesterol"
                                                                    value={form.onmeds_cholesterol}
                                                                    className={`min-w-0 w-full ${form.high_cholesterol === "yes" ? "visible" : "invisible"}`}
                                                                    onChange={handleChange}
                                                                    options={[
                                                                        { value: "yes", label: "Yes" },
                                                                        { value: "no", label: "No" },
                                                                    ]}
                                                                />
                                                            </div>
                                                        </div>


                                                        {/* LIFESTYLE & VITALS */}
                                                        <div className="bg-[#e1f0fb]/70 rounded-md p-3 sm:p-4 space-y-3 min-w-0">
                                                            <h1 className="text-sm font-semibold">Lifestyle & Vitals</h1>
                                                            <hr className="border-black/30" />

                                                            <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-x-5 gap-y-5 min-w-0">

                                                                {/* BLOOD PRESSURE */}
                                                                <h1 className="col-span-full font-semibold">
                                                                    Blood pressure (with use of digital device)
                                                                </h1>

                                                                <Field
                                                                    label="Blood pressure 1st Reading"
                                                                    name="bp1streading"
                                                                    className="min-w-0 w-full xl:col-span-2"
                                                                    value={form.bp1streading}
                                                                    onChange={handleChange}
                                                                />

                                                                <Field
                                                                    label="Blood pressure 2nd Reading"
                                                                    name="bp2ndreading"
                                                                    className="min-w-0 w-full xl:col-span-2"
                                                                    value={form.bp2ndreading}
                                                                    onChange={handleChange}
                                                                />

                                                                {/* SMOKING HISTORY */}
                                                                <hr className="col-span-full border-gray-300" />

                                                                <h1 className="col-span-full font-semibold">
                                                                    Smoking History
                                                                </h1>

                                                                <RadioField
                                                                    label="Current smoker"
                                                                    name="currentsmoker"
                                                                    className="min-w-0 w-full"
                                                                    value={form.currentsmoker}
                                                                    onChange={handleChange}
                                                                    options={[
                                                                        { value: "yes", label: "Yes" },
                                                                        { value: "no", label: "No" },
                                                                    ]}
                                                                />

                                                                <RadioField
                                                                    label="If yes, how many years smoking?"
                                                                    name="durationsmoking"
                                                                    className={`min-w-0 w-full ${form.currentsmoker === "yes" ? "visible" : "invisible"}`}
                                                                    value={form.durationsmoking}
                                                                    onChange={handleChange}
                                                                    options={[
                                                                        { value: "less_than_1_year", label: "Less than 1 year" },
                                                                        { value: "1_to_5_years", label: "1 to 5 years" },
                                                                        { value: "more_than_5_years", label: "More than 5 years" },
                                                                    ]}
                                                                />

                                                                <RadioField
                                                                    label="Previous smoker but subsequently discontinued"
                                                                    name="formersmoker"
                                                                    className="min-w-0 w-full"
                                                                    value={form.formersmoker}
                                                                    onChange={handleChange}
                                                                    options={[
                                                                        { value: "yes", label: "Yes" },
                                                                        { value: "no", label: "No" },
                                                                    ]}
                                                                />

                                                                <RadioField
                                                                    label="Intake of >1 standard alcoholic drink per day?"
                                                                    name="heavy_alcohol"
                                                                    className="min-w-0 w-full"
                                                                    value={form.heavy_alcohol}
                                                                    onChange={handleChange}
                                                                    options={[
                                                                        { value: "yes", label: "Yes" },
                                                                        { value: "no", label: "No" },
                                                                    ]}
                                                                />

                                                                {/* LIFESTYLE & DIET */}
                                                                <hr className="col-span-full border-gray-300" />

                                                                <h1 className="col-span-full font-semibold">
                                                                    Lifestyle & Diet
                                                                </h1>

                                                                <RadioField
                                                                    label="Physical exercise?"
                                                                    name="exercise"
                                                                    className="min-w-0 w-full"
                                                                    value={form.exercise}
                                                                    onChange={handleChange}
                                                                    options={[
                                                                        { value: "yes", label: "Yes" },
                                                                        { value: "no", label: "No" },
                                                                    ]}
                                                                />

                                                                <RadioField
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

                                                                <RadioField
                                                                    label="Intake of well-balanced diet (vegetables, fruits, meat, fish)?"
                                                                    name="balanced_diet"
                                                                    className="min-w-0 w-full"
                                                                    value={form.balanced_diet}
                                                                    onChange={handleChange}
                                                                    options={[
                                                                        { value: "yes", label: "Yes" },
                                                                        { value: "no", label: "No" },
                                                                    ]}
                                                                />

                                                                <RadioField
                                                                    label="Do you sleep >6 hours per day?"
                                                                    name="sleeps_6_hours"
                                                                    className="min-w-0 w-full"
                                                                    value={form.sleeps_6_hours}
                                                                    onChange={handleChange}
                                                                    options={[
                                                                        { value: "yes", label: "Yes" },
                                                                        { value: "no", label: "No" },
                                                                    ]}
                                                                />

                                                            </div>
                                                        </div>
                                                    </>

                                                    <div className="col-span-12 grid grid-cols-12 gap-4 bg-[#f2f3fa] rounded-md py-3 px-4 uppercase">
                                                        <div className="col-span-12 flex items-center gap-2 pb-1.5 border-b border-slate-300">
                                                            <ClipboardPenLine className="h-6 w-6 shrink-0 text-blue-600" />
                                                            <h1 className="normal-case text-base font-bold tracking-wide text-slate-800">
                                                            Screening and Medicine Provision
                                                            </h1>
                                                        </div>

                                                        <SelectField
                                                            label="Hypertension Status"
                                                            name="htn_status"
                                                            value={form.htn_status}
                                                            className="col-span-12 sm:col-span-6 lg:col-span-4"
                                                            onChange={(e) => {
                                                            const val = e.target.value;
                                                            setForm({
                                                                ...form,
                                                                htn_status: val,
                                                                htn_systolic2: val === "Newly Diagnosed" ? form.htn_systolic2 : "",
                                                                htn_diastolic2: val === "Newly Diagnosed" ? form.htn_diastolic2 : "",
                                                            });
                                                            }}
                                                            options={[
                                                            { value: "Known Hypertensive", label: "Known Hypertensive" },
                                                            { value: "Newly Diagnosed", label: "Newly Diagnosed" },
                                                            ]}
                                                        />

                                                        <div className="col-span-6 sm:col-span-3 lg:col-span-4 flex items-end gap-1">
                                                            <Field
                                                            label="1st Reading (Sys)"
                                                            placeholder="BP"
                                                            className="w-full min-w-0 "
                                                            name="htn_systolic1"
                                                            value={form.htn_systolic1}
                                                            onChange={handleChange}
                                                            type="number"
                                                            min="1"
                                                            step="1"
                                                            />
                                                            <span className="h-10 flex items-center text-lg font-semibold text-slate-600 select-none">
                                                            /
                                                            </span>
                                                            <Field
                                                            label="1st Reading (Dia)"
                                                            placeholder="BP"
                                                            className="w-full min-w-0"
                                                            name="htn_diastolic1"
                                                            value={form.htn_diastolic1}
                                                            onChange={handleChange}
                                                            type="number"
                                                            min="1"
                                                            step="1"
                                                            />
                                                        </div>

                                                        <div
                                                            className={`col-span-6 sm:col-span-3 lg:col-span-4 flex items-end gap-1 transition-opacity ${
                                                            form.htn_status !== "Newly Diagnosed"
                                                                ? "pointer-events-none select-none opacity-65"
                                                                : ""
                                                            }`}
                                                        >
                                                            <Field
                                                            label="2nd Reading (Sys)"
                                                            placeholder="BP"
                                                            className="w-full min-w-0"
                                                            name="htn_systolic2"
                                                            value={form.htn_systolic2}
                                                            disabled={form.htn_status !== "Newly Diagnosed"}
                                                            onChange={handleChange}
                                                            type="number"
                                                            min="1"
                                                            step="1"
                                                            />
                                                            <span className="h-10 flex items-center text-lg font-semibold text-slate-600 select-none">
                                                            /
                                                            </span>
                                                            <Field
                                                            label="2nd Reading (Dia)"
                                                            placeholder="BP"
                                                            className="w-full min-w-0"
                                                            name="htn_diastolic2"
                                                            value={form.htn_diastolic2}
                                                            disabled={form.htn_status !== "Newly Diagnosed"}
                                                            onChange={handleChange}
                                                            type="number"
                                                            min="1"
                                                            step="1"
                                                            />
                                                        </div>
                                                        <SelectField
                                                            label="Result"
                                                            className="col-span-6 sm:col-span-2 lg:col-span-4"
                                                            name="Result"
                                                            value={form.Result}
                                                            onChange={handleChange}
                                                            options={[
                                                            { value: "1", label: "1 - > 140/90 mmHg " },
                                                            { value: "0", label: "0 - < 140/90 mmHg" },
                                                            ]}
                                                        />
                                                        <Field
                                                            label="Completed Screening Date"
                                                            type="date"
                                                            className="col-span-12 sm:col-span-6 lg:col-span-4"
                                                            name="completed_screening_date"
                                                            value={form.completed_screening_date}
                                                            onChange={handleChange}
                                                        />
                                                        <div className= "col-span-12"/>
                                                        <SelectField
                                                            label="Medication Needed per Month"
                                                            className="col-span-12 sm:col-span-6 lg:col-span-4"
                                                            name="Medication"
                                                            value={form.Medication}
                                                            onChange={(e) => {
                                                                const val = e.target.value;
                                                                setForm({
                                                                ...form,
                                                                Medication: val,
                                                                initialMedNeeds: val === "1" ? form.initialMedNeeds : "",
                                                                changedPrescription: val === "0" ? form.changedPrescription : "",
                                                                });
                                                            }}
                                                            options={[
                                                                { value: "1", label: "1 - Initial Needs" },
                                                                { value: "0", label: "0 - Changed Prescription" },
                                                            ]}
                                                            />

                                                        <Field
                                                            label={
                                                                form.Medication === "0"
                                                                ? "Changed Prescription"
                                                                : "Initial Needs of Medication"
                                                            }
                                                            type="text"
                                                            className={`col-span-12 sm:col-span-6 lg:col-span-4 transition-opacity ${
                                                                form.Medication !== "1" && form.Medication !== "0"
                                                                ? "pointer-events-none select-none opacity-65"
                                                                : ""
                                                            }`}
                                                            name={form.Medication === "0" ? "changedPrescription" : "initialMedNeeds"}
                                                            value={
                                                                form.Medication === "0"
                                                                ? form.changedPrescription
                                                                : form.initialMedNeeds
                                                            }
                                                            disabled={form.Medication !== "1" && form.Medication !== "0"}
                                                            onChange={handleChange}
                                                            placeholder={
                                                                form.Medication === "0"
                                                                ? "Enter changed prescription..."
                                                                : "Enter initial medication needs..."
                                                            }
                                                            />
                                                     <div className="col-span-12 grid grid-cols-12 gap-4 bg-[#f2f3fa] rounded-md py-3 px-4 uppercase">
                                                        <div className="col-span-12 flex items-center gap-2 pb-1.5 border-b border-slate-300">
                                                            <ClipboardPenLine className="h-6 w-6 shrink-0 text-blue-600" />
                                                            <h1 className="normal-case text-base font-bold tracking-wide text-slate-800">
                                                                Hypertension
                                                            </h1>
                                                        </div>
                                                         <SelectField
                                                            label="AntiHypertensive Medication"
                                                            className="col-span-6 sm:col-span-2 lg:col-span-3"
                                                            name="Antihypmed"
                                                            value={form.Antihypmed}
                                                            onChange={handleChange}
                                                            options={[
                                                            { value: "Jan", label: "January " },
                                                            { value: "Feb", label: "February" },
                                                            { value: "March", label: "March" },
                                                            { value: "Apr", label: "April" },
                                                            { value: "May", label: "May" },
                                                            { value: "June", label: "June" },
                                                            { value: "July", label: "July" },
                                                            { value: "Aug", label: "August" },
                                                            { value: "Sep", label: "September" },
                                                            { value: "Oct", label: "October" },
                                                            { value: "Nov", label: "Novermber" },
                                                            { value: "Dec", label: "December" },
                                                            ]}
                                                        />    
                                                        <Field
                                                            label="Provided by Facility (PBF)"
                                                            placeholder="No."
                                                            className="col-span-12 sm:col-span-6 lg:col-span-3"
                                                            name="PBF"
                                                            value={form.PBF}
                                                            onChange={handleChange}
                                                        />
                                                        <Field
                                                            label="Out of Pocket"
                                                            placeholder="No."
                                                            className="col-span-12 sm:col-span-6 lg:col-span-3"
                                                            name="OOP"
                                                            value={form.OOP}
                                                            onChange={handleChange}
                                                        />
                                                        <RadioField
                                                            label="If PBF is 60% above"
                                                            name="both"
                                                            className="col-span-3 lg:col-span-2"
                                                            value={form.both}
                                                            onChange={handleChange}
                                                            options={[
                                                                { value: "Both", label: "Both" },
                                                            ]}
                                                        />
                                                        <div className="col-span-12 grid grid-cols-12 gap-4 bg-[#f2f3fa] rounded-md py-3 px-4 uppercase">
                                                        <div className="col-span-12 flex items-center gap-2 pb-1.5 border-b border-slate-300">
                                                            <ClipboardPenLine className="h-6 w-6 shrink-0 text-blue-600" />
                                                            <h1 className="normal-case text-base font-bold tracking-wide text-slate-800">
                                                                Type 2 Diabetes Millitus
                                                            </h1>
                                                        </div>
                                                        <SelectField
                                                            label="Result"
                                                            name="diabresult"
                                                            value={form.diab_result}
                                                            className="col-span-12 sm:col-span-6 lg:col-span-3"
                                                            onChange={handleChange}
                                                            options={[
                                                            {
                                                                value: "1",
                                                                label: "1 - Positive",
                                                            },
                                                            {
                                                                value: "0",
                                                                label: "0 - Negative",
                                                            },
                                                            ]}
                                                        />
                                                        <div className="col-span-12"/>
                                                        <SelectField
                                                            label="Antidiabetic Medication"
                                                            className="col-span-6 sm:col-span-2 lg:col-span-3"
                                                            name="antidiabmed"
                                                            value={form.antidiabmed}
                                                            onChange={handleChange}
                                                            options={[
                                                            { value: "Jan", label: "January " },
                                                            { value: "Feb", label: "February" },
                                                            { value: "March", label: "March" },
                                                            { value: "Apr", label: "April" },
                                                            { value: "May", label: "May" },
                                                            { value: "June", label: "June" },
                                                            { value: "July", label: "July" },
                                                            { value: "Aug", label: "August" },
                                                            { value: "Sep", label: "September" },
                                                            { value: "Oct", label: "October" },
                                                            { value: "Nov", label: "Novermber" },
                                                            { value: "Dec", label: "December" },
                                                            ]}
                                                        />    
                                                        <Field
                                                            label="Provided by Facility (PBF)"
                                                            placeholder="No."
                                                            className="col-span-12 sm:col-span-6 lg:col-span-3"
                                                            name="diabpbf"
                                                            value={form.diabpbf}
                                                            onChange={handleChange}
                                                        />
                                                        <Field
                                                            label="Out of Pocket"
                                                            placeholder="No."
                                                            className="col-span-12 sm:col-span-6 lg:col-span-3"
                                                            name="diaboop"
                                                            value={form.diaboop}
                                                            onChange={handleChange}
                                                        />
                                                        <RadioField
                                                            label="If PBF is 60% above"
                                                            name="diabboth"
                                                            className="col-span-3 lg:col-span-2"
                                                            value={form.diabboth}
                                                            onChange={handleChange}
                                                            options={[
                                                                { value: "Both", label: "Both" },
                                                            ]}
                                                        />
                                                        


                                                       </div> 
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

                <footer className="flex items-center justify-between border-t border-[#e2ded2] px-6 py-4">
                    <button
                        className="w-full rounded-lg border px-4 py-2 text-sm font-medium text-white bg-blue-500 hover:bg-blue-700 sm:w-auto"
                        onClick={() => { setForm(EMPTY_FIELDS) }}
                    >
                        Clear form
                    </button>
                    <div className="flex gap-3">
                        <button
                            className="rounded-lg bg-blue-500 px-4 py-2 text-sm font-medium text-white hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-50 disabled:hover:bg-blue-700"
                            onClick={async () => {7
                                if (!isComplete) return;
                                const ok = await submitFieldData();
                                if (ok) setForm(EMPTY_FIELDS);
                            }}
                        >
                            Save entry
                        </button>
                    </div>
                </footer>
            </div>
        </div>
    );
}
