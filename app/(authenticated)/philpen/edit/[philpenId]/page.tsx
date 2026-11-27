"use client"

import React, { useEffect, useMemo, useState, use } from "react";
import { createClient } from "@/lib/supabase/client";
import DatabaseInterface, { Data } from "@/lib/utils/db/DatabaseInterface";
import SupabaseDB from "@/lib/utils/db/SupabaseDB";
import AuthenticationInterface from "@/lib/utils/auth/AuthenticationInterface";
import SupabaseAuth from "@/lib/utils/auth/SupabaseAuth";
import { Field, SelectField, RadioField } from "@/components/forms/form-fields";
import {FileUser, FileExclamationPoint} from "lucide-react";


const supabase = createClient();
const db: DatabaseInterface = new SupabaseDB(supabase);
const auth: AuthenticationInterface = new SupabaseAuth(supabase);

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
    patient_no : "",
    last_name : "",
    first_name : "",
    middle_name : "",
    suffix : "",
    address : "",
    birth_date : "",
    sex : "",
    height_cm : "",
    weight_kg : "",
    contact_number : "",
    patient_id : "",

    // Medical history
    hxheartattack : "",
    hxheartattackfamily : "",
    hypertension : "",
    onmeds_hypertension : "",
    diabetes : "",
    onmeds_diabetes : "",
    high_cholesterol : "",
    onmeds_cholesterol : "",
    bp1streading : "",
    bp2ndreading : "",

    // Lifestyle
    currentsmoker : "",
    durationsmoking : "",
    formersmoker : "",
    heavy_alcohol : "",
    exercise : "",
    freqex : "",
    balanced_diet : "",
    sleeps_6_hours : "",
}

export default function EditPatientPhilPEN(
    {
        params
    } : {
        params: { philpenId: string }
    }
) {
    const [active, setActive] = useState(1);
    const [form, setForm] = useState(EMPTY_FIELDS);

    const [loading, setLoading] = useState(true);
    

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

    /* 
        Populate Fields
    */
    useEffect(() => {
        async function populateFields() {
            const assId = (await params).philpenId;
            const { data: recvRiskData, error: recvRiskError } = await (db as SupabaseDB).select(
                "risk_assessments",
                "*",
                [{
                    target: "assessment_id",
                    operator: "eq",
                    value: assId
                }],
                {
                    count: "exact"
                }
            );

            if (recvRiskError) console.log(recvRiskError);
            
            const patient_id = (recvRiskData as {[key: string]: any})[0].patient_id;

            const { data: recvPatientData, error: recvPatientError } = await (db as SupabaseDB).rpc(
                    "get_patient",
                    {
                        p_patient_id: patient_id
                    }
            );

            if (recvPatientError) console.log(recvPatientError);

            const mRecvRiskData = (recvRiskData as {[key: string]: any})[0]
            const mRecvPatientData = (recvPatientData as {[key: string]: any})[0]

            if (process.env.NODE_ENV === "development") {
                console.log("Patient Data:", mRecvPatientData);
                console.log("Risk Data:", mRecvRiskData);
            }
            
            // Populate

            // Patient Info

            const tForm: typeof EMPTY_FIELDS = {
                assessment_date: (mRecvRiskData.assessment_date as string),
                patient_no:  mRecvRiskData.patient_id,
                last_name: mRecvPatientData.last_name,
                first_name: mRecvPatientData.first_name,
                middle_name: mRecvPatientData.middle_name,
                suffix: mRecvPatientData.suffix,
                address: mRecvPatientData.address,
                birth_date: mRecvPatientData.birth_date,
                sex: mRecvPatientData.sex,
                height_cm: mRecvRiskData.height_cm,
                weight_kg: mRecvRiskData.weight_kg,
                contact_number: mRecvPatientData.contact_number,
                patient_id: mRecvPatientData.patient_id,

                hxheartattack: mRecvRiskData.personal_hx_heart_attack_stroke,
                hxheartattackfamily: mRecvRiskData.family_hx_heart_attack_stroke,
                hypertension: mRecvRiskData.hypertension,
                onmeds_hypertension: mRecvRiskData.hypertension_on_meds,
                diabetes: mRecvRiskData.diabetes,
                onmeds_diabetes: mRecvRiskData.diabetes_on_meds,
                high_cholesterol: mRecvRiskData.high_cholesterol,
                onmeds_cholesterol: mRecvRiskData.cholesterol_on_meds,
                bp1streading: "",
                bp2ndreading: "",

                currentsmoker: mRecvRiskData.currently_smoking,
                durationsmoking: mRecvRiskData.smoking_duration,
                formersmoker: mRecvRiskData.former_smoker,
                heavy_alcohol: mRecvRiskData.heavy_alcohol,
                exercise: mRecvRiskData.exercises,
                freqex: mRecvRiskData.exercise_frequency,
                balanced_diet: mRecvRiskData.balanced_diet,
                sleeps_6_hours: mRecvRiskData.sleeps_6_hours,
            }

            setForm(tForm);
        };

        populateFields();
    }, [params]);
    


    async function submitFieldData() {
        const orNull = (v: string) => (v === "" ? null : v);

        const assId = (await params).philpenId;
        const patientid = form.patient_no;

        const { error: patientErr } = await (db as SupabaseDB).rpc(
            "update_patient",
            {
                p_patient_id: patientid,
                p_first_name: form.first_name,
                p_last_name: form.last_name,
                p_middle_name: form.middle_name,
                p_suffix: form.suffix,
                p_birth_date: form.birth_date,
                p_sex: form.sex,
                p_contact_number: form.contact_number,
                p_address: form.address
            }
        )

        const { error: riskErr } = await (db as SupabaseDB).update(
            "risk_assessments",
            {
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
            false,
            [{
                target: "assessment_id",
                operator: "eq",
                value: assId
            }]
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


        return required.filter((key) => form[key].toString().trim() === "");
    }

    const missing = getMissingFields();
    const isComplete = missing.length === 0;

    

    return (
        <div className="fixed inset-x-0 bottom-0 top-[28px] grid grid-cols-1 md:grid-cols-[300px_minmax(0,1fr)] grid-rows-[auto_1fr] overflow-hidden bg-[#CEE2FF]">
            <header className="px-4 md:px-6 pb-4 pt-6 md:col-span-2">
                <p className="text-xs font-medium uppercase text-[#a24b27]">
                    Add patient · New entry
                </p>
                <h1 className="mt-2 text-4xl font-medium">
                    PhilPEN Risk Assessment
                </h1>
            </header>

            <aside className="hidden md:block min-h-0 overflow-y-auto pl-6 pb-6 md:row-start-2">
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
                                                        value={1}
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

                                                    <div className="bg-[#e1f0fb]/70 rounded-md py-2 px-3 text-xs font-medium uppercase space-y-2">
                                                        <h1 className="col-span-12 text-sm">Laboratory Results</h1>
                                                        <hr className="border-black/30 py-1" />
                                                        <div className="grid grid-cols-12 md:grid-cols-12 gap-4 divide-x divide-gray-300">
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
                        className="w-full rounded-lg border border-[#a24b27]/40 px-4 py-2 text-sm font-medium text-[#a24b27] hover:bg-slate-300 sm:w-auto"
                        onClick={() => { setForm(EMPTY_FIELDS) }}
                    >
                        Clear form
                    </button>
                    <div className="flex gap-3">
                        <button className="w-fit h-fit" onClick={() => console.log(form)}>
                            test button
                        </button>
                        <button
                            className="rounded-lg bg-blue-600 px-4 py-2 text-sm font-medium text-white hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-50 disabled:hover:bg-blue-700"
                            onClick={async () => {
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
