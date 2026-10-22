"use client";
import { DatePicker } from "@/components/ui/date-picker";
import { Checkbox } from "@radix-ui/react-checkbox";
import { DropdownMenu } from "@radix-ui/react-dropdown-menu";
import { propagateServerField } from "next/dist/server/lib/render-server";
import React, { useRef, useState } from "react";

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
            <div className="flex h-10 items-center gap-2">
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
                                flex h-10 min-w-10 items-center justify-center px-4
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


const EMPTY_FIELDS = {
    //Patient Info
    assessment_date: "", patient_no: "", family_serial_no: "",
    last_name: "", first_name: "", middle_initial: "",
    address: "", birth_date: "", sex: "",
    height_cm: "", weight_kg: "",
    //Risk Assessment
    current_smoker: "", ask: "", advice: "", assess: "", assist: "", arrange: "",

}

export default function AddPatientPhilPEN() {
    const [active, setActive] = useState(1);

    const [form, setForm] = useState(EMPTY_FIELDS);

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

    return (
        <div className="grid h-full grid-cols-[300px_1fr] grid-rows-1 overflow-hidden bg-[#CEE2FF]">
            {/* ASIDE: form parts tracker */}
            <aside className="overflow-y-auto p-6">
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
                            className="h-full rounded-full bg-blue-500"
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

            {/* RIGHT COLUMN */}
            <div className="flex min-h-0 flex-col">
                <header className="px-6 pb-4 pt-6">
                    <p className="text-xs font-medium uppercase text-[#a24b27]">
                        Add patient · New entry
                    </p>
                    <h1 className="mt-2 text-4xl font-medium">
                        PhilPEN Risk Assessment
                    </h1>
                </header>

                <section className="min-h-0 flex-1 space-y-4 overflow-y-auto px-6 pb-6 no-scrollbar">
                    {PARTS.map((p) => {
                        const open = active === p.id;
                        return (
                            <article
                                key={p.id}


                                onFocusCapture={() => setActive(p.id)}
                                className={`overflow-hidden rounded-xl border bg-white ${open ? "border-slate-600" : "border-slate-400"
                                    }`}
                            >
                                <button
                                    type="button"
                                    onClick={() => goTo(p.id)}
                                    aria-expanded={open}
                                    className={`flex w-full items-center gap-2 px-4 py-2 text-left ${open ? "bg-[#2474C6] text-white" : "bg-slate-200"
                                        }`}
                                >
                                    <span
                                        className={`flex h-7 w-7 px-2 items-center justify-center rounded-md text-xs font-semibold ${open ? "bg-white bg-opacity-20" : "bg-slate-300"
                                            }`}
                                    >
                                        {pad(p.id)}
                                    </span>
                                    <span className="text-sm font-semibold uppercase">
                                        {p.heading}
                                    </span>
                                    <span className="ml-auto text-xs opacity-70">{p.hint}</span>
                                </button>

                                <div
                                    className={`grid transition-all ease-in-out ${open ? "grid-rows-[1fr]" : "grid-rows-[0fr]"
                                        }`}
                                >
                                    <div
                                        className="min-h-0 overflow-hidden"

                                    >
                                        <div className="p-5">
                                            {p.id === 1 && (
                                                <div className="grid grid-cols-12 gap-4">
                                                    {/* Patient Info */}
                                                    <Field label="Date of Assessment" type="date" className="col-span-2 truncate" name="assessment_date" value={form.assessment_date} onChange={handleChange} />
                                                    <Field label="No." className="col-span-2" name="patient_no" value={form.patient_no} onChange={handleChange} />
                                                    <Field label="Family serial no." className="col-span-2" name="family_serial_no" value={form.family_serial_no} onChange={handleChange} />
                                                    <div className="col-span-6" />
                                                    <Field label="Last name" className="col-span-5" />
                                                    <Field label="First name" className="col-span-5" />
                                                    <Field label="M.I." className="col-span-2" />
                                                    <Field label="Complete address" className="col-span-12" name="address" value={form.address} onChange={handleChange}/>
                                                    <Field label="Date of birth" type="date" className="col-span-2" />
                                                    <Field label="Age" className="col-span-1" />
                                                    <Select_Field label="Sex" className="col-span-1" name="sex" value={form.sex} onChange={handleChange}
                                                        options={[
                                                            { value: "Male", label: "Male" },
                                                            { value: "Female", label: "Female" },
                                                        ]}
                                                    />
                                                    <Field label="Height (cm)" className="col-span-1" />
                                                    <Field label="Weight (kg)" className="col-span-1" />
                                                    <Field label="BMI" className="col-span-1" />
                                                </div>
                                            )}
                                            
                                            {p.id === 2 && (
                                                <div className="space-y-4">
                                                    <Field label="Age Group (A 20-59 | B 60+)" className="col-span-2" />
                                                    <div className="bg-[#f2f3fa] rounded-md py-2 px-3 text-xs font-medium uppercase space-y-2">
                                                        <h1>Risk Factor Assessment</h1>
                                                        <hr />

                                                        <div className="grid grid-cols-1 md:grid-cols-12 gap-4 divide-x divide-gray-300">
                                                            {/* Current Smoker */}
                                                            {/* Remove "Divide-*" after testing */}
                                                            <div className="md:col-span-3 space-y-1">
                                                                <Radio_Field
                                                                    label="Current Smoker (Past Year)"
                                                                    name="currentsmoker"
                                                                    value={form.sex}
                                                                    onChange={(e) => setForm({ ...form, sex: e.target.value })}
                                                                    options={[
                                                                        { value: "0", label: "0" },
                                                                        { value: "1", label: "1" },
                                                                        { value: "2", label: "2" },
                                                                        { value: "3", label: "3" },
                                                                    ]}
                                                                />
                                                                <p className="text-black/70 normal-case">
                                                                    0 no | 1 tobacco | 2 vapor | 3 both
                                                                </p>
                                                            </div>

                                                            {/* Ask / Advice / Assess */}
                                                            <div className="md:col-span-7 flex gap-4 text-center divide-x divide-gray-300">
                                                                <Radio_Field
                                                                    label="Ask"
                                                                    name="ask"
                                                                    value={form.ask}
                                                                    onChange={(e) => setForm({ ...form, ask: e.target.value })}
                                                                    options={[
                                                                        { value: "no", label: "NO" },
                                                                        { value: "yes", label: "YES" },
                                                                    ]}
                                                                />
                                                                <Radio_Field
                                                                    label="Advice"
                                                                    name="advice"
                                                                    value={form.advice}
                                                                    onChange={(e) => setForm({ ...form, advice: e.target.value })}
                                                                    options={[
                                                                        { value: "no", label: "NO" },
                                                                        { value: "yes", label: "YES" },
                                                                    ]}
                                                                />
                                                                <Radio_Field
                                                                    label="Assess"
                                                                    name="assess"
                                                                    value={form.assess}
                                                                    onChange={(e) => setForm({ ...form, assess: e.target.value })}
                                                                    options={[
                                                                        { value: "no", label: "NO" },
                                                                        { value: "yes", label: "YES" },
                                                                    ]}
                                                                />
                                                                <Radio_Field
                                                                    label="Assist"
                                                                    name="assist"
                                                                    value={form.assist}
                                                                    onChange={(e) => setForm({ ...form, assist: e.target.value })}
                                                                    options={[
                                                                        { value: "no", label: "NO" },
                                                                        { value: "yes", label: "YES" },
                                                                    ]}
                                                                />
                                                                <Radio_Field
                                                                    label="Arrange"
                                                                    name="arrange"
                                                                    value={form.arrange}
                                                                    onChange={(e) => setForm({ ...form, arrange: e.target.value })}
                                                                    options={[
                                                                        { value: "no", label: "NO" },
                                                                        { value: "yes", label: "YES" },
                                                                    ]}
                                                                />
                                                            </div>
                                                        </div>
                                                    </div>
                                                    <div className="grid grid-cols-12 gap-4 bg-[#f2f3fa] rounded-md py-1 px-2 text-nowrap uppercase">
                                                        <div className="col-span-12 flex flex-col gap-1">
                                                            <h1 className="col-span-12 text-xs font-medium">Hypertension screening & medicine provision</h1>
                                                            <hr className="col-span-12 border-t border-gray-400" />
                                                        </div>
                                                        <Field label="1st Reading" type="date" className="col-span-3" name="assessment_date" value={form.assessment_date} onChange={handleChange} />
                                                        <Field label="2st Reading (≥3 Days)" type="date" className="col-span-3" name="assessment_date" value={form.assessment_date} onChange={handleChange} />

                                                    </div>
                                                    <div className="grid grid-cols-12 gap-4 bg-[#f2f3fa] rounded-md py-1 px-2 text-nowrap uppercase">
                                                        <div className="col-span-12 flex flex-col gap-1">
                                                            <h1 className="col-span-12 text-xs font-medium">Type 2 diabetes mellitus screening</h1>
                                                            <hr className="col-span-12 border-t border-gray-400" />
                                                        </div>
                                                    </div>
                                                    <div className="grid grid-cols-12 gap-4 bg-[#f2f3fa] rounded-md py-1 px-2 text-nowrap uppercase">


                                                        <textarea className="col-span-12 resize-none no-scrollbar" name="" id=""></textarea>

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
                    <button className="rounded-lg border border-[#a24b27]/40 px-4 py-2 text-sm font-medium text-[#a24b27] hover:bg-slate-300" onClick={() => setForm(EMPTY_FIELDS)}>
                        Clear form
                    </button>
                    <div className="flex gap-3">
                        <button className="rounded-lg border border-slate-400 bg-white px-4 py-2 text-sm font-medium hover:bg-slate-200">
                            Save draft
                        </button>
                        <button className="rounded-lg bg-blue-600 px-4 py-2 text-sm font-medium text-white hover:bg-blue-500" onClick={() => console.log(form)}>
                            Save entry
                        </button>
                    </div>
                </footer>
            </div>
        </div>
    );
}