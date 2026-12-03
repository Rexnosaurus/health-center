"use client";

import React, { useState } from "react";
import { Users, UserRound, Contact, ShieldCheck } from "lucide-react";
import BannerCard from "@/components/layout/banner-card";
import { createAdminClient } from "@/lib/supabase/admin";
import ModalWarn from "@/components/shared/ModalWarning";
import { createUser } from "./actions";
import { createClient } from "@/lib/supabase/client";
import DatabaseInterface from "@/lib/utils/db/DatabaseInterface";
import SupabaseDB from "@/lib/utils/db/SupabaseDB";
import { formatWeekNumber } from "react-day-picker";
import { AuthApiError, isAuthApiError } from "@supabase/supabase-js";
import { is } from "date-fns/locale";
import Modal from "@/components/shared/Modal";

const PARTS = [
    {
        id: 1,
        heading: "Personal Information",
        hint: "Name, sex, birth date",
        icon: UserRound,
    },
    {
        id: 2,
        heading: "Contact Information",
        hint: "Address, phone, email",
        icon: Contact,
    },
    {
        id: 3,
        heading: "Account Settings",
        hint: "Role, status, password",
        icon: ShieldCheck,
    },
];

function Field({
    label,
    className = "",
    ...props
}: { label: string } & React.InputHTMLAttributes<HTMLInputElement>) {
    return (
        <label className={`flex flex-col gap-1 ${className}`}>
            <span className="text-sm font-medium uppercase text-black/70">
                {label}
            </span>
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
            <span className="text-sm font-medium uppercase text-black/70">
                {label}
            </span>
            <select
                {...props}
                className="h-10 rounded-lg border border-slate-400 bg-white px-2"
            >
                <option
                    disabled
                    hidden
                    value=""
                >
                    --
                </option>
                {options.map((opt) => (
                    <option
                        key={opt.value}
                        value={opt.value}
                    >
                        {opt.label}
                    </option>
                ))}
            </select>
        </label>
    );
}

const EMPTY_FIELDS = {
    first_name: "",
    middle_name: "",
    last_name: "",
    suffix: "none",
    sex: "",
    birthdate: "",
    address: "",
    contactnum: "",
    email: "",
    role: "",
    status: "Active",
    password: "",
    confirm_password: "",
};

const BUTTON_STYLES = `w-full h-fit py-2 px-1 border border-2 border-gray rounded-xl`;

export default function AddAccountPage() {
    const [active, setActive] = useState(1);
    const [form, setForm] = useState(EMPTY_FIELDS);
    const [saveConfirm, setSaveConfirm] = useState(false);

    function handleChange(
        e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>,
    ) {
        const { name, value } = e.target;
        setForm((prev) => ({ ...prev, [name]: value }));
    }

    const pad = (n: number) => String(n).padStart(2, "0");

    function goTo(id: number) {
        setActive(id);
    }

    const [submitClicked, setSubmitClicked] = useState(false);

    return (
        <div className="flex flex-col w-full h-full gap-4 p-6 px-6">
            <BannerCard
                img={{ src: "/static/maderan-card.png", alt: "Add Account banner" }}
                icon={<Users className="h-24 w-24 stroke-1" />}
                header="Account Management"
                headerClassName="text-lg"
                main="Add Account"
                mainClassName="text-3xl font-semibold"
                footer="Fill in the details below to create a new account."
                footerClassName="text-lg"
            />

            {PARTS.map((p) => {
                const open = active === p.id;
                const Icon = p.icon;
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
                                className={`flex h-7 w-7 items-center justify-center rounded-md px-2 text-xs font-semibold ${open ? "bg-white bg-opacity-20" : "bg-slate-300"
                                    }`}
                            >
                                {pad(p.id)}
                            </span>
                            <Icon className="h-4 w-4 shrink-0" />
                            <span className="text-sm font-semibold uppercase">
                                {p.heading}
                            </span>
                            <span className="ml-auto text-xs opacity-70">{p.hint}</span>
                        </button>

                        <div
                            className={`grid transition-all ease-in-out ${open ? "grid-rows-[1fr]" : "grid-rows-[0fr]"
                                }`}
                        >
                            <div className="min-h-0 overflow-hidden">
                                <div className="p-5">
                                    {p.id === 1 && (
                                        <div className="grid grid-cols-12 gap-4">
                                            <Field
                                                label="Last name"
                                                className="col-span-12 md:col-span-6 lg:col-span-4"
                                                name="last_name"
                                                value={form.last_name}
                                                onChange={handleChange}
                                                required
                                            />
                                            <Field
                                                label="First name"
                                                className="col-span-12 md:col-span-6 lg:col-span-4"
                                                name="first_name"
                                                value={form.first_name}
                                                onChange={handleChange}
                                                required
                                            />
                                            <Field
                                                label="Middle name"
                                                className="col-span-12 md:col-span-6 lg:col-span-4"
                                                name="middle_name"
                                                value={form.middle_name}
                                                onChange={handleChange}
                                            />
                                            <Select_Field
                                                label="Suffix"
                                                className="col-span-12 md:col-span-6 lg:col-span-4"
                                                name="suffix"
                                                value={form.suffix}
                                                onChange={handleChange}
                                                options={[
                                                    { value: "none", label: "None" },
                                                    { value: "Jr.", label: "Jr." },
                                                    { value: "Sr.", label: "Sr." },
                                                    { value: "II", label: "II" },
                                                    { value: "III", label: "III" },
                                                ]}
                                            />
                                            <Select_Field
                                                label="Sex"
                                                className="col-span-12 md:col-span-6 lg:col-span-4"
                                                name="sex"
                                                value={form.sex}
                                                onChange={handleChange}
                                                options={[
                                                    { value: "Male", label: "Male" },
                                                    { value: "Female", label: "Female" },
                                                ]}
                                            />
                                            <Field
                                                label="Date of Birth"
                                                type="date"
                                                className="col-span-12 sm:col-span-6 lg:col-span-4"
                                                name="birthdate"
                                                value={form.birthdate}
                                                onChange={handleChange}
                                            />
                                        </div>
                                    )}

                                    {p.id === 2 && (
                                        <div className="grid grid-cols-12 gap-4">
                                            <Field
                                                label="Address"
                                                className="col-span-12 md:col-span-6 lg:col-span-12"
                                                name="address"
                                                value={form.address}
                                                onChange={handleChange}
                                                required
                                            />
                                            <Field
                                                label="Contact No."
                                                className="col-span-12 md:col-span-6 lg:col-span-4"
                                                name="contactnum"
                                                placeholder="xxx-xxx-xxxx"
                                                value={form.contactnum}
                                                onChange={handleChange}
                                            />
                                            <Field
                                                label="Email"
                                                className="col-span-12 md:col-span-6 lg:col-span-4"
                                                name="email"
                                                value={form.email}
                                                onChange={handleChange}
                                                required
                                            />
                                        </div>
                                    )}

                                    {p.id === 3 && (
                                        <div className="grid grid-cols-12 gap-4">
                                            <Select_Field
                                                label="Role"
                                                className="col-span-12 md:col-span-6 lg:col-span-4"
                                                name="role"
                                                value={form.role}
                                                onChange={handleChange}
                                                options={[
                                                    { value: "admin", label: "Admin" },
                                                    { value: "midwife", label: "Midwife" },
                                                ]}
                                            />
                                            <Select_Field
                                                label="Status"
                                                className="col-span-12 md:col-span-6 lg:col-span-4"
                                                name="status"
                                                value={form.status}
                                                onChange={handleChange}
                                                options={[
                                                    { value: "Active", label: "Active" },
                                                    { value: "Inactive", label: "Inactive" },
                                                ]}
                                            />
                                            <Field
                                                label="Password"
                                                className="col-span-12 md:col-span-6 lg:col-span-4"
                                                name="password"
                                                type="password"
                                                value={form.password}
                                                onChange={handleChange}
                                                required
                                            />
                                            <Field
                                                label="Confirm Password"
                                                className="col-span-12 md:col-span-6 lg:col-span-4"
                                                name="confirm_password"
                                                type="password"
                                                value={form.confirm_password}
                                                onChange={handleChange}
                                                required
                                            />
                                        </div>
                                    )}
                                </div>
                            </div>
                        </div>
                    </article>
                );
            })}

            <footer className="flex flex-row h-fit w-full mt-auto">
                <Modal
                    state={saveConfirm}
                    stateSetter={setSaveConfirm}>
                    <div className="flex flex-col">
                        <header>
                            <h1 className="px-6 text-center">
                                Are you sure you want to add this new account?
                            </h1>
                        </header>

                        <div className="grid grid-cols-2 w-full h-fit mt-10 gap-4">
                            <button className={`${BUTTON_STYLES}`}
                                onClick={(e) => {
                                    e.stopPropagation();
                                    setSaveConfirm(false);
                                }}>
                                No
                            </button>

                            <button className={`${BUTTON_STYLES} bg-blue-300 ${submitClicked ? "disabled" : ""}`}
                                onClick={async (e) => {
                                    e.stopPropagation();
                                    setSubmitClicked(true);

                                    const supabase = createClient();
                                    const db: DatabaseInterface = new SupabaseDB(supabase);

                                    try {
                                        const data = await createUser(
                                            form.email,
                                            form.password
                                        );

                                        const { data: pubData, error: pubError } = await db.update(
                                            "users",
                                            {
                                                full_name: form.first_name + " " + form.middle_name + " " + form.last_name + " " + form.suffix,
                                                role: form.role.toLowerCase(),
                                            },
                                            false,
                                            [{
                                                target: "id",
                                                operator: "eq",
                                                value: (data as { id: string }).id
                                            }]
                                        );

                                        if (process.env.NODE_ENV === "development") {
                                            console.log("Name: ", form.first_name + form.middle_name + form.last_name + form.suffix);
                                            console.log("User created", form.role);
                                        }
                                        if (pubError) console.error("Error creating user", pubError);
                                        setSaveConfirm(false);
                                    } catch (err) {
                                        if (isAuthApiError(err)) {
                                            console.error("Error creating user", err);

                                            if (err.code === "email_exists") {
                                                alert("Email already exists. Please use a different email.");
                                            }

                                            setSaveConfirm(false);
                                        }
                                    }
                                }}>
                                Yes
                            </button>
                        </div>
                    </div>
                </Modal>


                <button className="ml-auto rounded-lg bg-blue-500 px-4 py-2 text-sm font-medium text-white hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-50 disabled:hover:bg-blue-700"
                    onClick={() => {
                        if (form.password.length < 8) {
                            alert("Password must be equal or greater than 8 characters");
                            return;
                        }

                        if (form.password !== form.confirm_password) {
                            alert("Password does not match.");
                            return;
                        }
                        else if (!form.password || !form.confirm_password) {
                            alert("Please enter a password.");
                            return;
                        }

                        setSaveConfirm(true);
                    }}>
                    Save
                </button>
            </footer>
        </div>
    );
}
