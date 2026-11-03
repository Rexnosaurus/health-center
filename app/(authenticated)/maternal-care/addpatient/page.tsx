"use client";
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
    hint: "DOH TCL columns 1-13",
  },
  {
    id: 2,
    title: "Pre Natal Care Part 1",
    heading: "Pre Natal Care Part 1",
    hint: "8ANC visits, danger signs, BMI, Td vaccines",
  },
  {
    id: 3,
    title: "Pre Natal Care Part 2",
    heading: "Pre Natal Care Part 2",
    hint: "Deworming, IFA, MM, Calcium Carbonate",
  },
  {
    id: 4,
    title: "Laboratory Screenings",
    heading: "LABORATORY SCREENINGS",
    hint: "",
  },
  {
    id: 5,
    title: "Intrapartum Care",
    heading: "INTRAPARTUM CARE",
    hint: "Delivery outcome, type, birth weight, place, attendant",
  },
  {
    id: 6,
    title: "Pospartum Care",
    heading: "Pospartum Care (4PNC)",
    hint: "4 visits, IFA, Vitamin A",
  },
];

function Field({
  label,
  className = "",
  ...props
}: { label: string } & React.InputHTMLAttributes<HTMLInputElement>) {
  return (
    <label className={`flex flex-col gap-1 ${className}`}>
      <span className="text-xs font-medium uppercase text-black/70">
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
      <span className="text-xs font-medium uppercase">{label}</span>
      <select
        {...props}
        className="h-10 rounded-lg border border-slate-400 bg-white "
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
    <div
      role="radiogroup"
      className={`relative flex flex-col gap-1 ${className}`}
    >
      <span className="text-xs font-medium uppercase">{label}</span>
      <div className="flex flex-wrap items-center gap-2">
        {options.map((opt) => (
          <label
            key={opt.value}
            className=" relative cursor-pointer"
          >
            <input
              {...props}
              type="radio"
              value={opt.value}
              checked={value === opt.value}
              className="peer sr-only"
            />
            <span
              className="
                               flex h-10 items-center justify-center px-6
                                rounded-md border-2 border-gray-400 bg-white text-sm
                                transition-all duration-200
                                peer-checked:border-pink-600 peer-checked:bg-pink-600 peer-checked:text-white
                                peer-focus-visible:ring-2 peer-focus-visible:ring-pink-300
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
  //patient info
  patient_no: "",
  family_serial_no: "",
  last_name: "",
  first_name: "",
  middle_initial: "",
  address: "",
  birth_date: "",
  sex: "",
  height_cm: "",
  weight_kg: "",
  agegroup: "",

  //prenatalpart1
  assessment_date: "",
  visit_date1: "",
  visit_date2: "",
  visit_date3: "",
  visit_date4: "",
  visit_date5: "",
  visit_date6: "",
  visit_date7: "",
  visit_date8: "",
  ANC: "",
  BPsigns: "",
  HBPsigns: "",
  Dangersigns: "",
  Dangersigns1: "",
  Residency: "",
  td1: "",
  td2: "",
  td3: "",
  td4: "",
  td5: "",

  //prenatalpart2
  deworm: "",
  dategiven: "",
  ifa1: "",
  ifa2: "",
  ifa3: "",
  ifa4: "",
  ifa5: "",
  ifa6: "",
  ifacomplete: "",
  micronut1: "",
  micronut2: "",
  micronut3: "",
  micronut4: "",
  micronut5: "",
  micronut6: "",
  Micronutcomplete: "",
  calcium1: "",
  calcium2: "",
  calcium3: "",
  Calciumcomplete: "",

  //laboratoryscreenings
  cbcdate: "",
  cbcchoice: "",
  gestationaldate: "",
  gestationalchoice: "",
  hepatitisdate: "",
  hepatitischoice: "",
  hivdate: "",
  hivchoice: "",
  syphilisdate: "",
  syphilischoice: "",

  //intrapartum
  deliverydate: "",
  delOutcome: "",
  deltype: "",
  dateofdel: "",
  timeofdel: "",
  birthweight: "",
  placeofdelivery: "",
  pDelivery: "",
  gender: "",
  birthAttendant: "",

  //postnatal
  postvisit_date1: "",
  postvisit_date2: "",
  postvisit_date3: "",
  postvisit_date4: "",
  postANC: "",
  postBPsigns: "",
  postHBPsigns: "",
  postDangersigns: "",
  postDangersigns1: "",
  postResidency: "",
  postifa1: "",
  postifa2: "",
  postifa3: "",
  postifacomplete: "",
};

export default function AddPatientPhilPEN() {
  const [active, setActive] = useState(1);

  const [form, setForm] = useState(EMPTY_FIELDS);

  function handleChange(
    e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>,
  ) {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
  }

  const total = PARTS.length;
  const pad = (n: number) => String(n).padStart(2, "0");

  // click on sidebar item or card header: open that partw
  function goTo(id: number) {
    setActive(id);
  }

  return (
    <div className="fixed inset-x-0 bottom-0 top-[28px] grid grid-cols-1 grid-rows-[auto_auto_1fr] md:grid-cols-[300px_minmax(0,1fr)] md:grid-rows-[auto_1fr] overflow-hidden bg-pink-200">
      <header className="px-6 pb-4 pt-6 md:col-span-2">
        <p className="text-xs font-medium uppercase text-[#a24b27]">
          Add patient · New entry
        </p>
        <h1 className="mt-2 text-4xl font-medium">
          Maternal Care — Target Client Registration
        </h1>
      </header>
      {/* ASIDE: form parts tracker */}
      <aside className="min-h-0 overflow-y-auto px-6 pb-6">
        <nav className="rounded-2xl border border-black bg-white p-4 ">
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
            {PARTS.map((p) => (
              <li key={p.id}>
                <button
                  type="button"
                  onClick={() => goTo(p.id)}
                  className={`flex w-full items-center rounded-lg px-3 py-2.5 text-left text-sm ${
                    active === p.id
                      ? "bg-pink-400 font-semibold text-white"
                      : "text-slate-600 hover:bg-pink-300"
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
        <section className="min-h-0 flex-1 space-y-4 overflow-y-auto px-6 pb-6 no-scrollbar">
          {PARTS.map((p) => {
            const open = active === p.id;
            return (
              <article
                key={p.id}
                onFocusCapture={() => setActive(p.id)}
                className={`overflow-hidden rounded-xl border bg-white ${
                  open ? "border-slate-600" : "border-slate-400"
                }`}
              >
                <button
                  type="button"
                  onClick={() => goTo(p.id)}
                  aria-expanded={open}
                  className={`flex w-full items-center gap-2 px-4 py-2 text-left ${
                    open ? "bg-pink-400 text-white" : "bg-slate-200"
                  }`}
                >
                  <span
                    className={`flex h-7 w-7 px-2 items-center justify-center rounded-md text-xs font-semibold ${
                      open ? "bg-white bg-opacity-20" : "bg-slate-300"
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
                  className={`grid transition-all ease-in-out ${
                    open ? "grid-rows-[1fr]" : "grid-rows-[0fr]"
                  }`}
                >
                  <div className="min-h-0 overflow-hidden">
                    <div className="p-5">
                      {p.id === 1 && (
                        <div className="grid grid-cols-12 gap-4">
                          <Field
                            label="Date of Assessment"
                            type="date"
                            className="col-span-12 sm:col-span-6 lg:col-span-2"
                            name="assessment_date"
                            value={form.assessment_date}
                            onChange={handleChange}
                          />
                          <Field
                            label="No."
                            className="col-span-6 sm:col-span-3 lg:col-span-2"
                            name="patient_no"
                            value={form.patient_no}
                            onChange={handleChange}
                          />
                          <Field
                            label="Family serial no."
                            className="col-span-6 sm:col-span-3 lg:col-span-2"
                            name="family_serial_no"
                            value={form.family_serial_no}
                            onChange={handleChange}
                          />
                          <div className="hidden lg:block lg:col-span-6" />
                          <Field
                            label="Last name"
                            className="col-span-12 sm:col-span-5"
                          />
                          <Field
                            label="First name"
                            className="col-span-12 sm:col-span-5"
                          />
                          <Field
                            label="M.I."
                            className="col-span-4 sm:col-span-2"
                          />
                          <Field
                            label="Complete address"
                            className="col-span-12 sm:col-span-8 lg:col-span-10"
                          />
                          <Field
                            label="Gravida"
                            className="col-span-6 sm:col-span-2 lg:col-span-1"
                          />
                          <Field
                            label="Parity"
                            className="col-span-6 sm:col-span-2 lg:col-span-1"
                          />
                          <Field
                            label="Date of birth"
                            type="date"
                            className="col-span-12 sm:col-span-4 lg:col-span-2"
                          />
                          <Field
                            label="Age"
                            className="col-span-6 sm:col-span-2 lg:col-span-1"
                          />
                          <Select_Field
                            label="Sex"
                            className="col-span-6 sm:col-span-2 lg:col-span-1"
                            name="sex"
                            value={form.sex}
                            onChange={handleChange}
                            options={[
                              { value: "Male", label: "Male" },
                              { value: "Female", label: "Female" },
                            ]}
                          />
                          <Field
                            label="Height (cm)"
                            className="col-span-4 sm:col-span-2 lg:col-span-1"
                          />
                          <Field
                            label="Weight (kg)"
                            className="col-span-4 sm:col-span-2 lg:col-span-1"
                          />
                          <Field
                            label="BMI"
                            className="col-span-4 sm:col-span-2 lg:col-span-1"
                          />
                          <Select_Field
                            label="Age group: A. 10-14, B. 15-19, C. 20-49 "
                            className="col-span-12 sm:col-span-6 lg:col-span-3"
                            name="agegroup"
                            value={form.agegroup}
                            onChange={handleChange}
                            options={[
                              { value: "A", label: "A" },
                              { value: "B", label: "B" },
                              { value: "C", label: "C" },
                            ]}
                          />
                        </div>
                      )}
                      {p.id === 2 && (
                        <div className="space-y-4">
                          <div className="grid grid-cols-12 gap-4 bg-[#f2f3fa] rounded-md py-1 px-2 lg:text-nowrap uppercase">
                            <div className="col-span-12 flex flex-col gap-1">
                              <h1 className="text-xs font-medium">
                                PRENATAL CHECK-UP WITH BP MEASUREMENT
                              </h1>
                              <hr className="border-t border-gray-400" />
                            </div>
                            <Field
                              label="Visit 1"
                              type="date"
                              className="col-span-6 lg:col-span-3"
                              name="visit_date1"
                              value={form.visit_date1}
                              onChange={handleChange}
                            />
                            <Field
                              label="Systolic"
                              placeholder="BP"
                              className="col-span-3 lg:col-span-1"
                            />
                            <Field
                              label="Diastolic"
                              placeholder="BP"
                              className="col-span-3 lg:col-span-1"
                            />

                            <Field
                              label="Visit 2"
                              type="date"
                              className="col-span-6 lg:col-span-3"
                              name="visit_date2"
                              value={form.visit_date2}
                              onChange={handleChange}
                            />
                            <Field
                              label="Systolic"
                              placeholder="BP"
                              className="col-span-3 lg:col-span-1"
                            />
                            <Field
                              label="Diastolic"
                              placeholder="BP"
                              className="col-span-3 lg:col-span-1"
                            />

                            <Field
                              label="Visit 3"
                              type="date"
                              className="col-span-6 lg:col-span-3"
                              name="visit_date3"
                              value={form.visit_date3}
                              onChange={handleChange}
                            />
                            <Field
                              label="Systolic"
                              placeholder="BP"
                              className="col-span-3 lg:col-span-1"
                            />
                            <Field
                              label="Diastolic"
                              placeholder="BP"
                              className="col-span-3 lg:col-span-1"
                            />

                            <Field
                              label="Visit 4"
                              type="date"
                              className="col-span-6 lg:col-span-3"
                              name="visit_date4"
                              value={form.visit_date4}
                              onChange={handleChange}
                            />
                            <Field
                              label="Systolic"
                              placeholder="BP"
                              className="col-span-3 lg:col-span-1"
                            />
                            <Field
                              label="Diastolic"
                              placeholder="BP"
                              className="col-span-3 lg:col-span-1"
                            />

                            <Field
                              label="Visit 5"
                              type="date"
                              className="col-span-6 lg:col-span-3"
                              name="visit_date5"
                              value={form.visit_date5}
                              onChange={handleChange}
                            />
                            <Field
                              label="Systolic"
                              placeholder="BP"
                              className="col-span-3 lg:col-span-1"
                            />
                            <Field
                              label="Diastolic"
                              placeholder="BP"
                              className="col-span-3 lg:col-span-1"
                            />

                            <Field
                              label="Visit 6"
                              type="date"
                              className="col-span-6 lg:col-span-3"
                              name="visit_date6"
                              value={form.visit_date6}
                              onChange={handleChange}
                            />
                            <Field
                              label="Systolic"
                              placeholder="BP"
                              className="col-span-3 lg:col-span-1"
                            />
                            <Field
                              label="Diastolic"
                              placeholder="BP"
                              className="col-span-3 lg:col-span-1"
                            />

                            <Field
                              label="Visit 7"
                              type="date"
                              className="col-span-6 lg:col-span-3"
                              name="visit_date7"
                              value={form.visit_date7}
                              onChange={handleChange}
                            />
                            <Field
                              label="Systolic"
                              placeholder="BP"
                              className="col-span-3 lg:col-span-1"
                            />
                            <Field
                              label="Diastolic"
                              placeholder="BP"
                              className="col-span-3 lg:col-span-1"
                            />

                            <Field
                              label="Visit 8"
                              type="date"
                              className="col-span-6 lg:col-span-3"
                              name="visit_date8"
                              value={form.visit_date8}
                              onChange={handleChange}
                            />
                            <Field
                              label="Systolic"
                              placeholder="BP"
                              className="col-span-3 lg:col-span-1"
                            />
                            <Field
                              label="Diastolic"
                              placeholder="BP"
                              className="col-span-3 lg:col-span-1"
                            />
                          </div>
                          <div className="bg-[#f2f3fa] rounded-md py-2 px-3 text-xs font-medium uppercase space-y-2">
                            <div className="grid grid-cols-12 md:grid-cols-12 gap-4 divide-x divide-gray-300">
                              <Radio_Field
                                label="COMPLETED 8ANC?"
                                name="BPsigns"
                                value={form.BPsigns}
                                className="col-span-12 lg:col-span-5"
                                onChange={(e) =>
                                  setForm({ ...form, BPsigns: e.target.value })
                                }
                                options={[
                                  { value: "yes", label: "yes" },
                                  { value: "no", label: "No" },
                                ]}
                              />
                              <Radio_Field
                                label="IDENTIFIED WITH HIGH BP DANGER SIGNS & REFERRED?"
                                name="HBPsigns"
                                value={form.HBPsigns}
                                className="col-span-12 lg:col-span-6"
                                onChange={(e) =>
                                  setForm({ ...form, HBPsigns: e.target.value })
                                }
                                options={[
                                  { value: "yes", label: "yes" },
                                  { value: "no", label: "No" },
                                ]}
                              />
                              <Radio_Field
                                label="WITH DANGER SIGNS?"
                                name="Dangersigns"
                                value={form.Dangersigns}
                                className="col-span-12 lg:col-span-5"
                                onChange={(e) =>
                                  setForm({
                                    ...form,
                                    Dangersigns: e.target.value,
                                  })
                                }
                                options={[
                                  { value: "yes", label: "yes" },
                                  { value: "no", label: "No" },
                                ]}
                              />
                              <Radio_Field
                                label="IF YES, IDENTIFY ATLEAST 1"
                                name="Dangersigns1"
                                value={form.Dangersigns1}
                                className="col-span-12 lg:col-span-6"
                                onChange={(e) =>
                                  setForm({
                                    ...form,
                                    Dangersigns1: e.target.value,
                                  })
                                }
                                options={[
                                  {
                                    value: "Severe Headache",
                                    label: "Severe Headache",
                                  },
                                  {
                                    value: "Visual Disturbances",
                                    label: "Visual Disturbances",
                                  },
                                  {
                                    value: "Severe Epigastric Pain",
                                    label: "Severe Epigastric Pain",
                                  },
                                ]}
                              />
                              <Radio_Field
                                label="A. RESIDENT / B. TRANS-IN / C. TRANS-OUT BEFORE RECEIVING 8ANC"
                                name="residency?"
                                value={form.Residency}
                                className="col-span-12 lg:col-span-5"
                                onChange={(e) =>
                                  setForm({
                                    ...form,
                                    Residency: e.target.value,
                                  })
                                }
                                options={[
                                  {
                                    value: "A. Resident",
                                    label: "A. Resident",
                                  },
                                  {
                                    value: "B. Trans-In",
                                    label: "B. Trans-In",
                                  },
                                  {
                                    value: "C. Trans-Out",
                                    label: "C. Trans-Out",
                                  },
                                ]}
                              />
                              <Field
                                label="Weight (KG)"
                                className="col-span-6 lg:col-span-1"
                              />
                              <Field
                                label="BMI"
                                className="col-span-6 lg:col-span-1"
                              />
                              <Field
                                label="Nutrational Status"
                                className="col-span-12 lg:col-span-2"
                              />
                            </div>
                            <div className="grid grid-cols-12 gap-4">
                              <h1 className="col-span-12 text-xs font-medium gap-2">
                                IMMUNIZATION - TETANUS DIPHTHERIA (TD) -
                                CONTAINING VACCINE DATES
                              </h1>
                              <hr className="col-span-12 border-t border-gray-400" />

                              <Field
                                label="TD 1"
                                type="date"
                                className="col-span-6 lg:col-span-2"
                                name="td1"
                                value={form.td1}
                                onChange={handleChange}
                              />
                              <Field
                                label="TD 2"
                                type="date"
                                className="col-span-6 lg:col-span-2"
                                name="td2"
                                value={form.td2}
                                onChange={handleChange}
                              />
                              <Field
                                label="TD 3"
                                type="date"
                                className="col-span-6 lg:col-span-2"
                                name="td3"
                                value={form.td3}
                                onChange={handleChange}
                              />
                              <Field
                                label="TD 4"
                                type="date"
                                className="col-span-6 lg:col-span-2"
                                name="td4"
                                value={form.td4}
                                onChange={handleChange}
                              />
                              <Field
                                label="TD 5"
                                type="date"
                                className="col-span-6 lg:col-span-2"
                                name="td5"
                                value={form.td5}
                                onChange={handleChange}
                              />

                              <Field
                                label="REMARKS/ACTION TAKEN"
                                className="col-span-12"
                              />
                            </div>
                          </div>
                        </div>
                      )}
                      {p.id === 3 && (
                        <div className="space-y-4">
                          <div className="bg-[#f2f3fa] rounded-md py-2 px-3 text-xs font-medium uppercase space-y-2">
                            <div className="grid grid-cols-12 md:grid-cols-12 gap-4 divide-x divide-gray-300">
                              <Radio_Field
                                label="deworming tablet during 2nd trimester?"
                                name="deworm"
                                value={form.deworm}
                                className="col-span-12 lg:col-span-5"
                                onChange={(e) =>
                                  setForm({ ...form, deworm: e.target.value })
                                }
                                options={[
                                  { value: "yes", label: "yes" },
                                  { value: "no", label: "No" },
                                ]}
                              />
                              <Field
                                label="Date Given"
                                type="date"
                                className="col-span-12 :col-span-3"
                                name="dategiven"
                                value={form.dategiven}
                                onChange={handleChange}
                              />
                            </div>
                            <br></br>
                            <div className="grid grid-cols-12 gap-4 bg-[#f2f3fa] rounded-md py-1 px-2 text-nowrap uppercase">
                              <div className="col-span-12 flex flex-col gap-2">
                                <h1 className="text-xs font-medium">
                                  iron with folic acid (IFA)
                                </h1>
                                <hr className="border-t border-gray-400" />
                              </div>
                              <Field
                                label="tabs"
                                placeholder="No."
                                className="col-span-4 lg:col-span-1"
                              />
                              <Field
                                label="Visit 1"
                                type="date"
                                className="col-span-8 lg:col-span-3"
                                name="ifa1"
                                value={form.ifa1}
                                onChange={handleChange}
                              />

                              <Field
                                label="tabs"
                                placeholder="No."
                                className="col-span-4 lg:col-span-1"
                              />
                              <Field
                                label="Visit 2"
                                type="date"
                                className="col-span-8 lg:col-span-3"
                                name="ifa2"
                                value={form.ifa2}
                                onChange={handleChange}
                              />

                              <Field
                                label="tabs"
                                placeholder="No."
                                className="col-span-4 lg:col-span-1"
                              />
                              <Field
                                label="Visit 3"
                                type="date"
                                className="col-span-8 lg:col-span-3"
                                name="ifa3"
                                value={form.ifa3}
                                onChange={handleChange}
                              />

                              <Field
                                label="tabs"
                                placeholder="No."
                                className="col-span-4 lg:col-span-1"
                              />
                              <Field
                                label="Visit 4"
                                type="date"
                                className="col-span-8 lg:col-span-3"
                                name="ifa4"
                                value={form.ifa4}
                                onChange={handleChange}
                              />

                              <Field
                                label="tabs"
                                placeholder="No."
                                className="col-span-4 lg:col-span-1"
                              />
                              <Field
                                label="Visit 5"
                                type="date"
                                className="col-span-8 lg:col-span-3"
                                name="ifa5"
                                value={form.ifa5}
                                onChange={handleChange}
                              />

                              <Field
                                label="tabs"
                                placeholder="No."
                                className="col-span-4 lg:col-span-1"
                              />
                              <Field
                                label="Visit 6"
                                type="date"
                                className="col-span-8 lg:col-span-3"
                                name="ifa6"
                                value={form.ifa6}
                                onChange={handleChange}
                              />

                              <Radio_Field
                                label="ifa completed?"
                                name="ifacomplete"
                                value={form.ifacomplete}
                                className="col-span-12 lg:col-span-5"
                                onChange={(e) =>
                                  setForm({
                                    ...form,
                                    ifacomplete: e.target.value,
                                  })
                                }
                                options={[
                                  { value: "yes", label: "yes" },
                                  { value: "no", label: "No" },
                                ]}
                              />
                            </div>
                            <br></br>
                            <div className="grid grid-cols-12 gap-4 bg-[#f2f3fa] rounded-md py-1 px-2 text-nowrap uppercase">
                              <div className="col-span-12 flex flex-col gap-2">
                                <h1 className="text-xs font-medium">
                                  multiple micronutrient (MM)
                                </h1>
                                <hr className="border-t border-gray-400" />
                              </div>
                              <Field
                                label="tabs"
                                placeholder="No."
                                className="col-span-4 lg:col-span-1"
                              />
                              <Field
                                label="Visit 1"
                                type="date"
                                className="col-span-8 lg:col-span-3"
                                name="micronut1"
                                value={form.micronut1}
                                onChange={handleChange}
                              />

                              <Field
                                label="tabs"
                                placeholder="No."
                                className="col-span-4 lg:col-span-1"
                              />
                              <Field
                                label="Visit 2"
                                type="date"
                                className="col-span-8 lg:col-span-3"
                                name="micronut2"
                                value={form.micronut2}
                                onChange={handleChange}
                              />

                              <Field
                                label="tabs"
                                placeholder="No."
                                className="col-span-4 lg:col-span-1"
                              />
                              <Field
                                label="Visit 3"
                                type="date"
                                className="col-span-8 lg:col-span-3"
                                name="micronut3"
                                value={form.micronut3}
                                onChange={handleChange}
                              />

                              <Field
                                label="tabs"
                                placeholder="No."
                                className="col-span-4 lg:col-span-1"
                              />
                              <Field
                                label="Visit 4"
                                type="date"
                                className="col-span-8 lg:col-span-3"
                                name="micronut4"
                                value={form.micronut4}
                                onChange={handleChange}
                              />

                              <Field
                                label="tabs"
                                placeholder="No."
                                className="col-span-4 lg:col-span-1"
                              />
                              <Field
                                label="Visit 5"
                                type="date"
                                className="col-span-8 lg:col-span-3"
                                name="micronut5"
                                value={form.micronut5}
                                onChange={handleChange}
                              />

                              <Field
                                label="tabs"
                                placeholder="No."
                                className="col-span-4 lg:col-span-1"
                              />
                              <Field
                                label="Visit 6"
                                type="date"
                                className="col-span-8 lg:col-span-3"
                                name="micronut6"
                                value={form.micronut6}
                                onChange={handleChange}
                              />

                              <Radio_Field
                                label="MM completed?"
                                name="Micronutcomplete"
                                value={form.Micronutcomplete}
                                className="col-span-12 lg:col-span-5"
                                onChange={(e) =>
                                  setForm({
                                    ...form,
                                    Micronutcomplete: e.target.value,
                                  })
                                }
                                options={[
                                  { value: "yes", label: "yes" },
                                  { value: "no", label: "No" },
                                ]}
                              />
                              <br></br>
                              <div className="col-span-12 flex flex-col gap-2">
                                <h1 className="col-span-12 text-xs font-medium">
                                  Calcium Carbonate (CC)
                                </h1>
                                <hr className="col-span-12 border-t border-gray-400" />
                              </div>
                              <Field
                                label="tabs"
                                placeholder="No."
                                className="col-span-4 lg:col-span-1"
                              />
                              <Field
                                label="Visit 1"
                                type="date"
                                className="col-span-8 lg:col-span-3"
                                name="calcium1"
                                value={form.calcium1}
                                onChange={handleChange}
                              />

                              <Field
                                label="tabs"
                                placeholder="No."
                                className="col-span-4 lg:col-span-1"
                              />
                              <Field
                                label="Visit 2"
                                type="date"
                                className="col-span-8 lg:col-span-3"
                                name="calcium2"
                                value={form.calcium2}
                                onChange={handleChange}
                              />

                              <Field
                                label="tabs"
                                placeholder="No."
                                className="col-span-4 lg:col-span-1"
                              />
                              <Field
                                label="Visit 3"
                                type="date"
                                className="col-span-8 lg:col-span-3"
                                name="calcium3"
                                value={form.calcium3}
                                onChange={handleChange}
                              />

                              <Radio_Field
                                label="CC Completed?"
                                name="Calciumcomplete"
                                value={form.Calciumcomplete}
                                className="col-span-5"
                                onChange={(e) =>
                                  setForm({
                                    ...form,
                                    Calciumcomplete: e.target.value,
                                  })
                                }
                                options={[
                                  { value: "yes", label: "yes" },
                                  { value: "no", label: "No" },
                                ]}
                              />
                            </div>
                          </div>
                        </div>
                      )}
                      {p.id === 4 && (
                        <div className="space-y-4">
                          <div className="bg-[#f2f3fa] rounded-md py-2 px-3 text-xs font-medium uppercase space-y-2">
                            <div className="grid grid-cols-12 gap-1 bg-[#f2f3fa] rounded-md py-1 px-2 text-nowrap uppercase">
                              <div className="col-span-12 flex flex-col gap-1">
                                <h1 className="col-span-12 text-xs font-medium">
                                  cbc / hgb & hct
                                </h1>
                              </div>
                              <Field
                                label=""
                                type="date"
                                className="col-span-3"
                                name="cbcdate"
                                value={form.cbcdate}
                                onChange={handleChange}
                              />
                              <Radio_Field
                                label=""
                                name="cbcchoice"
                                value={form.cbcchoice}
                                className="col-span-5 "
                                onChange={(e) =>
                                  setForm({
                                    ...form,
                                    cbcchoice: e.target.value,
                                  })
                                }
                                options={[
                                  {
                                    value: "with anemia",
                                    label: "with anemia",
                                  },
                                  {
                                    value: "without anemia",
                                    label: "without anemia",
                                  },
                                ]}
                              />
                            </div>
                            <div className="grid grid-cols-12 gap-1 bg-[#f2f3fa] rounded-md py-1 px-2 text-nowrap uppercase">
                              <div className="col-span-12 flex flex-col gap-2">
                                <h1 className="col-span-12 text-xs font-medium">
                                  GESTATIONAL DIABETES
                                </h1>
                              </div>
                              <Field
                                label=""
                                type="date"
                                className="col-span-3"
                                name="gestationaldate"
                                value={form.gestationaldate}
                                onChange={handleChange}
                              />
                              <Radio_Field
                                label=""
                                name="gestationalchoice"
                                value={form.gestationalchoice}
                                className="col-span-5"
                                onChange={(e) =>
                                  setForm({
                                    ...form,
                                    gestationalchoice: e.target.value,
                                  })
                                }
                                options={[
                                  { value: "positive", label: "positive" },
                                  { value: "negative", label: "negative" },
                                ]}
                              />
                            </div>
                            <div className="grid grid-cols-12 gap-1 bg-[#f2f3fa] rounded-md py-1 px-2 text-nowrap uppercase">
                              <div className="col-span-12 flex flex-col gap-2">
                                <h1 className="col-span-12 text-xs font-medium">
                                  hepatitis b
                                </h1>
                              </div>
                              <Field
                                label=""
                                type="date"
                                className="col-span-3"
                                name="hepatitisdate"
                                value={form.hepatitisdate}
                                onChange={handleChange}
                              />
                              <Radio_Field
                                label=""
                                name="hepatitischoice"
                                value={form.hepatitischoice}
                                className="col-span-5"
                                onChange={(e) =>
                                  setForm({
                                    ...form,
                                    hepatitischoice: e.target.value,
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
                            <div className="grid grid-cols-12 gap-1 bg-[#f2f3fa] rounded-md py-1 px-2 text-nowrap uppercase">
                              <div className="col-span-12 flex flex-col gap-2">
                                <h1 className="col-span-12 text-xs font-medium">
                                  hiv
                                </h1>
                              </div>
                              <Field
                                label=""
                                type="date"
                                className="col-span-3"
                                name="hivdate"
                                value={form.hivdate}
                                onChange={handleChange}
                              />
                              <Radio_Field
                                label=""
                                name="hivchoice"
                                value={form.hivchoice}
                                className="col-span-5"
                                onChange={(e) =>
                                  setForm({
                                    ...form,
                                    hivchoice: e.target.value,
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
                            <div className="grid grid-cols-12 gap-1 bg-[#f2f3fa] rounded-md py-1 px-2 text-nowrap uppercase">
                              <div className="col-span-12 flex flex-col gap-2">
                                <h1 className="col-span-12 text-xs font-medium">
                                  syphilis
                                </h1>
                              </div>
                              <Field
                                label=""
                                type="date"
                                className="col-span-3"
                                name="syphilisdate"
                                value={form.syphilisdate}
                                onChange={handleChange}
                              />
                              <Radio_Field
                                label=""
                                name="syphilischoice"
                                value={form.syphilischoice}
                                className="col-span-5"
                                onChange={(e) =>
                                  setForm({
                                    ...form,
                                    syphilischoice: e.target.value,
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
                          </div>
                        </div>
                      )}
                      {p.id === 5 && (
                        <div className="space-y-4">
                          <div className="bg-[#f2f3fa] rounded-md py-2 px-3 text-xs font-medium uppercase space-y-2">
                            <div className="grid grid-cols-12 md:grid-cols-12 gap- divide-x divide-gray-300">
                              <Radio_Field
                                label="Delivery Outcome"
                                name="delOutcome"
                                value={form.delOutcome}
                                className="col-span-12 lg:col-span-4"
                                onChange={(e) =>
                                  setForm({
                                    ...form,
                                    delOutcome: e.target.value,
                                  })
                                }
                                options={[
                                  { value: "Full term", label: "full term" },
                                  { value: "Pre term", label: "pre term" },
                                  {
                                    value: "fatal death",
                                    label: "fatal death",
                                  },
                                  {
                                    value: "miscarriage",
                                    label: "miscarriage",
                                  },
                                ]}
                              />
                              <Radio_Field
                                label="Delivery type"
                                name="deltype"
                                value={form.deltype}
                                className="col-span-12 lg:col-span-5"
                                onChange={(e) =>
                                  setForm({ ...form, deltype: e.target.value })
                                }
                                options={[
                                  {
                                    value: "cesarean section",
                                    label: "cesarean section",
                                  },
                                  {
                                    value: "vaginal delivery",
                                    label: "vaginal delivery",
                                  },
                                  {
                                    value: "combines vaginal cesarean",
                                    label: "combined vaginal cesarean",
                                  },
                                ]}
                              />
                            </div>
                            <div className="grid grid-cols-12 gap-4 bg-[#f2f3fa] rounded-md py-1 px-2 text-nowrap uppercase">
                              <div className="col-span-12 flex flex-col gap-2"></div>

                              <Field
                                label="Date Of Delivery"
                                type="date"
                                className="col-span-12 sm:col-span-6 lg:col-span-3"
                                name="dateofdel"
                                value={form.dateofdel}
                                onChange={handleChange}
                              />

                              <Field
                                label="Time of Delivery"
                                type="time"
                                className="col-span-12 sm:col-span-6 lg:col-span-3"
                                name="timeofdel"
                                value={form.timeofdel}
                                onChange={handleChange}
                              />

                              <Select_Field
                                label="Sex"
                                className="col-span-4 sm:col-span-2 lg:col-span-1"
                                name="gender"
                                value={form.gender}
                                onChange={handleChange}
                                options={[
                                  { value: "Male", label: "Male" },
                                  { value: "Female", label: "Female" },
                                ]}
                              />

                              <Field
                                label="Weight"
                                className="col-span-4 sm:col-span-5 lg:col-span-2"
                              />

                              <Field
                                label="Weight Class"
                                className="col-span-4 sm:col-span-5 lg:col-span-2"
                              />

                              <Select_Field
                                label="Place of Delivery "
                                className="col-span-12 sm:col-span-6 lg:col-span-3"
                                name="pDelivery"
                                value={form.pDelivery}
                                onChange={handleChange}
                                options={[
                                  {
                                    value: "Health Facility",
                                    label: "Health Facility",
                                  },
                                  {
                                    value: "None Health Facility",
                                    label: "None Health Facility",
                                  },
                                ]}
                              />

                              <Select_Field
                                label="Place of Delivery "
                                className="col-span-12 sm:col-span-6 lg:col-span-3"
                                name="pDelivery"
                                value={form.pDelivery}
                                onChange={handleChange}
                                options={[
                                  {
                                    value: "Health Facility",
                                    label: "Health Facility",
                                  },
                                  {
                                    value: "None Health Facility",
                                    label: "None Health Facility",
                                  },
                                ]}
                              />

                              <Select_Field
                                label="Birth Attendant "
                                className="col-span-12 sm:col-span-6 lg:col-span-3"
                                name="birthAttendant"
                                value={form.birthAttendant}
                                onChange={handleChange}
                                options={[
                                  { value: "Doctor", label: "MD - Doctor" },
                                  { value: "Nurse", label: "RN - Nurse" },
                                  { value: "Midwife", label: "MW -Midwife" },
                                  { value: "Others", label: "O - Others" },
                                ]}
                              />
                              <Field
                                label="REMARKS/ACTION TAKEN"
                                className="col-span-12"
                              />
                            </div>
                          </div>
                        </div>
                      )}
                      {p.id === 6 && (
                        <div className="space-y-4">
                          <div className="grid grid-cols-12 gap-4 bg-[#f2f3fa] rounded-md py-1 px-2 text-nowrap uppercase">
                            <div className="col-span-12 flex flex-col gap-1">
                              <h1 className="col-span-12 text-xs font-medium">
                                POSTNATAL CHECK-UP WITH BP MEASUREMENT
                              </h1>
                              <hr className="col-span-12 border-t border-gray-400" />
                            </div>
                            <Field
                              label="Visit 1"
                              type="date"
                              className="col-span-6 lg:col-span-3"
                              name="postvisit_date1"
                              value={form.postvisit_date1}
                              onChange={handleChange}
                            />
                            <Field
                              label="Systolic"
                              placeholder="BP"
                              className="col-span-3 lg:col-span-1"
                            />
                            <Field
                              label="Diastolic"
                              placeholder="BP"
                              className="col-span-3 lg:col-span-1"
                            />

                            <Field
                              label="Visit 2"
                              type="date"
                              className="col-span-6 lg:col-span-3"
                              name="postvisit_date2"
                              value={form.postvisit_date2}
                              onChange={handleChange}
                            />
                            <Field
                              label="Systolic"
                              placeholder="BP"
                              className="col-span-3 lg:col-span-1"
                            />
                            <Field
                              label="Diastolic"
                              placeholder="BP"
                              className="col-span-3 lg:col-span-1"
                            />

                            <Field
                              label="Visit 3"
                              type="date"
                              className="col-span-6 lg:col-span-3"
                              name="postvisit_date3"
                              value={form.postvisit_date3}
                              onChange={handleChange}
                            />
                            <Field
                              label="Systolic"
                              placeholder="BP"
                              className="col-span-3 lg:col-span-1"
                            />
                            <Field
                              label="Diastolic"
                              placeholder="BP"
                              className="col-span-3 lg:col-span-1"
                            />

                            <Field
                              label="Visit 4"
                              type="date"
                              className="col-span-6 lg:col-span-3"
                              name="visit_date4"
                              value={form.postvisit_date4}
                              onChange={handleChange}
                            />
                            <Field
                              label="Systolic"
                              placeholder="BP"
                              className="col-span-3 lg:col-span-1"
                            />
                            <Field
                              label="Diastolic"
                              placeholder="BP"
                              className="col-span-3 lg:col-span-1"
                            />
                          </div>
                          <div className="bg-[#f2f3fa] rounded-md py-2 px-3 text-xs font-medium uppercase space-y-2">
                            <div className="grid grid-cols-12 md:grid-cols-12 gap-4 divide-x divide-gray-300">
                              <Radio_Field
                                label="COMPLETED 8ANC?"
                                name="postBPsigns"
                                value={form.postBPsigns}
                                className="col-span-12 lg:col-span-5"
                                onChange={(e) =>
                                  setForm({
                                    ...form,
                                    postBPsigns: e.target.value,
                                  })
                                }
                                options={[
                                  { value: "yes", label: "yes" },
                                  { value: "no", label: "No" },
                                ]}
                              />
                              <Radio_Field
                                label="IDENTIFIED WITH HIGH BP DANGER SIGNS & REFERRED?"
                                name="postHBPsigns"
                                value={form.postHBPsigns}
                                className="col-span-12 lg:col-span-5"
                                onChange={(e) =>
                                  setForm({
                                    ...form,
                                    postHBPsigns: e.target.value,
                                  })
                                }
                                options={[
                                  { value: "yes", label: "yes" },
                                  { value: "no", label: "No" },
                                ]}
                              />
                              <Radio_Field
                                label="WITH DANGER SIGNS?"
                                name="postDangersigns"
                                value={form.postDangersigns}
                                className="col-span-12 lg:col-span-5"
                                onChange={(e) =>
                                  setForm({
                                    ...form,
                                    postDangersigns: e.target.value,
                                  })
                                }
                                options={[
                                  { value: "yes", label: "yes" },
                                  { value: "no", label: "No" },
                                ]}
                              />
                              <Radio_Field
                                label="IF YES, IDENTIFY ATLEAST 1"
                                name="postDangersigns1"
                                value={form.postDangersigns1}
                                className="col-span-12 lg:col-span-5"
                                onChange={(e) =>
                                  setForm({
                                    ...form,
                                    postDangersigns1: e.target.value,
                                  })
                                }
                                options={[
                                  {
                                    value: "Severe Headache",
                                    label: "Severe Headache",
                                  },
                                  {
                                    value: "Visual Disturbances",
                                    label: "Visual Disturbances",
                                  },
                                  {
                                    value: "Severe Epigastric Pain",
                                    label: "Severe Epigastric Pain",
                                  },
                                ]}
                              />
                              <Radio_Field
                                label="A. RESIDENT / B. TRANS-IN / C. TRANS-OUT BEFORE RECEIVING 8ANC"
                                name="postResidency"
                                value={form.postResidency}
                                className="col-span-12 lg:col-span-5"
                                onChange={(e) =>
                                  setForm({
                                    ...form,
                                    postResidency: e.target.value,
                                  })
                                }
                                options={[
                                  {
                                    value: "A. Resident",
                                    label: "A. Resident",
                                  },
                                  {
                                    value: "B. Trans-In",
                                    label: "B. Trans-In",
                                  },
                                  {
                                    value: "C. Trans-Out",
                                    label: "C. Trans-Out",
                                  },
                                ]}
                              />
                            </div>
                            <div className="grid grid-cols-12 gap-4">
                              <div className="col-span-12 flex flex-col gap-2">
                                <h1 className="col-span-12 text-xs font-medium">
                                  iron with folic acid (IFA)
                                </h1>
                                <hr className="col-span-12 border-t border-gray-400" />
                              </div>

                              <Field
                                label="Visit 1"
                                type="date"
                                className="col-span-6 lg:col-span-3"
                                name="postifa1"
                                value={form.postifa1}
                                onChange={handleChange}
                              />

                              <Field
                                label="tabs"
                                placeholder="No."
                                className="col-span-3 lg:col-span-1"
                              />
                              <Field
                                label="Visit 2"
                                type="date"
                                className="col-span-6 lg:col-span-3"
                                name="postifa2"
                                value={form.postifa2}
                                onChange={handleChange}
                              />

                              <Field
                                label="tabs"
                                placeholder="No."
                                className="col-span-3 lg:col-span-1"
                              />
                              <Field
                                label="Visit 3"
                                type="date"
                                className="col-span-6 lg:col-span-3"
                                name="postifa3"
                                value={form.postifa3}
                                onChange={handleChange}
                              />

                              <Field
                                label="tabs"
                                placeholder="No."
                                className="col-span-3 lg:col-span-1"
                              />

                              <Radio_Field
                                label="ifa completed?"
                                name="postifacomplete"
                                value={form.postifacomplete}
                                className="col-span-12 lg:col-span-5"
                                onChange={(e) =>
                                  setForm({
                                    ...form,
                                    postifacomplete: e.target.value,
                                  })
                                }
                                options={[
                                  { value: "yes", label: "yes" },
                                  { value: "no", label: "No" },
                                ]}
                              />

                              <Field
                                label="REMARKS/ACTION TAKEN"
                                className="col-span-12"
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

        <footer className="flex items-center justify-between border-t border-[#e2ded2] px-6 py-4">
          <button
            className="rounded-lg border border-[#a24b27]/40 px-4 py-2 text-sm font-medium text-[#a24b27] hover:bg-slate-300"
            onClick={() => setForm(EMPTY_FIELDS)}
          >
            Clear form
          </button>
          <div className="flex gap-3">
            <button className="rounded-lg border border-slate-400 bg-white px-4 py-2 text-sm font-medium hover:bg-slate-200">
              Save draft
            </button>
            <button className="rounded-lg bg-pink-500 px-4 py-2 text-sm font-medium text-white hover:bg-pink-700">
              Save entry
            </button>
          </div>
        </footer>
      </div>
    </div>
  );
}
