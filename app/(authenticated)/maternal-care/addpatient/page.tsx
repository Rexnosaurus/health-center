"use client";

import React, { useRef, useState } from "react";
import BannerCard from "@/components/layout/banner-card";
import {FileUser, ClipboardPlus, FlaskConical, HeartHandshake, BookHeart, Baby, Syringe, PillBottle} from "lucide-react";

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
    title: "Pospartum Care",
    heading: "Pospartum Care (4PNC)",
    hint: "4 visits, IFA, Vitamin A",
    icon: HeartHandshake,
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
  HBPdate: "",
  elevatedbp: "",
  Dangersigns: "",
  Dangersigns1: "",
  Residency: "",
  Residencydate: "",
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
  datecompleted: "",
  micronut1: "",
  micronut2: "",
  micronut3: "",
  micronut4: "",
  micronut5: "",
  micronut6: "",
  Micronutcomplete: "",
  datecompleted1:"",
  calcium1: "",
  calcium2: "",
  calcium3: "",
  Calciumcomplete: "",
  datecompleted2: "",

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
  confirmatory_date: "",
  confirmatorychoice: "",
  treatment: "",

  //intrapartum
  deliverydate: "",
  delOutcome: "",
  deltype: "",
  dateofdel: "",
  timeofdel: "",
  birthweight: "",
  pDelivery: "",
  pDeliveryType: "",
  gender: "",
  birthAttendant: "",
  Otherfield: "",

  //postnatal
  postvisit_date1: "",
  postvisit_date2: "",
  postvisit_date3: "",
  postvisit_date4: "",
  postANC: "",
  postelevatedbp: "",
  postHBPsigns: "",
  postHBPdate: "",
  postDangersigns: "",
  postDangersigns1: "",
  postResidency: "",
  postResidencydate: "",
  postifa1: "",
  postifa2: "",
  postifa3: "",
  postifacomplete: "",
  postdatecompleted: "",
  vitAcomplete: "",
  vitAdatecompleted: ""
};

export default function AddPatientMaternalCare() {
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
      <div className="fixed inset-x-0 bottom-0 top-[48px] grid w-full grid-cols-1 grid-rows-[auto_1fr] gap-6 overflow-hidden bg-gradient-to-t from-pink-300 to-white p-6 md:grid-cols-[260px_1fr]">
        <div className="col-span-full">
          <BannerCard
            img={{ src: "/static/Maternalcare.png", alt: "Maternal care banner" }}
            icon={<Baby className="h-24 w-24 stroke-1" />}
            overlayColorClassName="bg-gradient-to-r from-pink-500 via-pink-300 via-55% to-pink-500/35"
            header="Maternal Care"
            headerClassName="text-lg"
            main="Target Client List"
            mainClassName="text-3xl font-semibold"
            footer="Add patient records for maternal care services"
            footerClassName="text-lg"
          />
        </div>
            {/* ASIDE: form parts tracker */}
            <aside className="hidden min-h-0 overflow-y-auto md:row-start-2 md:block">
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
                      className={`flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-left text-sm ${
                        active === p.id
                          ? "bg-pink-500 font-semibold text-white"
                          : "text-slate-600 hover:bg-pink-300"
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
      </aside>

      <div className="flex h-full min-h-0 flex-col md:row-start-2">
        <section className="no-scrollbar min-h-0 flex-1 space-y-4 overflow-y-auto pb-6">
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
                    open ? "bg-pink-500 text-white" : "bg-slate-200"
                  }`}
                >
                  <span
                    className={`flex h-7 w-7 items-center justify-center rounded-md px-2 text-xs font-semibold ${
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
                              type="date"
                              className="col-span-6 lg:col-span-3"
                              name="visit_date1"
                              value={form.visit_date1}
                              onChange={handleChange}
                            />
                            <div className="col-span-6 lg:col-span-2 flex items-end gap-1">
                              <Field
                                label="Systolic"
                                placeholder="BP"
                                className="w-full min-w-0"
                              />
                              <span className="h-10 flex items-center text-lg font-semibold text-slate-600 select-none">
                                /
                              </span>
                              <Field
                                label="Diastolic"
                                placeholder="BP"
                                className="w-full min-w-0"
                              />
                            </div>

                            <Field 
                              label="Visit 2 (2nd tri)" 
                              type="date" className="col-span-3" 
                              name="visit_date2" 
                              value={form.visit_date2} 
                              onChange={handleChange} 
                            />

                            <div className="col-span-6 lg:col-span-2 flex items-end gap-1">
                              <Field
                                label="Systolic"
                                placeholder="BP"
                                className="w-full min-w-0"
                              />
                              <span className="h-10 flex items-center text-lg font-semibold text-slate-600 select-none">
                                /
                              </span>
                              <Field
                                label="Diastolic"
                                placeholder="BP"
                                className="w-full min-w-0"
                              />
                            </div>  

                            <Field 
                              label="Visit 3 (2nd tri)" 
                              type="date" 
                              className="col-span-3" 
                              name="visit_date3" 
                              value={form.visit_date3} 
                              onChange={handleChange} 
                            />
                            <div className="col-span-6 lg:col-span-2 flex items-end gap-1">
                              <Field
                                label="Systolic"
                                placeholder="BP"
                                className="w-full min-w-0"
                              />
                              <span className="h-10 flex items-center text-lg font-semibold text-slate-600 select-none">
                                /
                              </span>
                              <Field
                                label="Diastolic"
                                placeholder="BP"
                                className="w-full min-w-0"
                              />
                            </div>

                            <Field 
                              label="Visit 4 (3rd tri)" 
                              type="date" 
                              className="col-span-3" 
                              name="visit_date4" 
                              value={form.visit_date4} 
                              onChange={handleChange} 
                            />
                             <div className="col-span-6 lg:col-span-2 flex items-end gap-1">
                              <Field
                                label="Systolic"
                                placeholder="BP"
                                className="w-full min-w-0"
                              />
                              <span className="h-10 flex items-center text-lg font-semibold text-slate-600 select-none">
                                /
                              </span>
                              <Field
                                label="Diastolic"
                                placeholder="BP"
                                className="w-full min-w-0"
                              />
                            </div>

                            <Field 
                              label="Visit 5 (3rd tri)" 
                              type="date" 
                              className="col-span-3" 
                              name="visit_date5" 
                              value={form.visit_date5} 
                              onChange={handleChange} 
                            />
                             <div className="col-span-6 lg:col-span-2 flex items-end gap-1">
                              <Field
                                label="Systolic"
                                placeholder="BP"
                                className="w-full min-w-0"
                              />
                              <span className="h-10 flex items-center text-lg font-semibold text-slate-600 select-none">
                                /
                              </span>
                              <Field
                                label="Diastolic"
                                placeholder="BP"
                                className="w-full min-w-0"
                              />
                            </div>

                            <Field 
                              label="Visit 6 (3rd tri)" 
                              type="date" 
                              className="col-span-3" 
                              name="visit_date6" 
                              value={form.visit_date6} 
                              onChange={handleChange} 
                            />
                             <div className="col-span-6 lg:col-span-2 flex items-end gap-1">
                              <Field
                                label="Systolic"
                                placeholder="BP"
                                className="w-full min-w-0"
                              />
                              <span className="h-10 flex items-center text-lg font-semibold text-slate-600 select-none">
                                /
                              </span>
                              <Field
                                label="Diastolic"
                                placeholder="BP"
                                className="w-full min-w-0"
                              />    
                            </div>

                            <Field 
                              label="Visit 7 (3rd tri)" 
                              type="date" 
                              className="col-span-3" 
                              name="visit_date7" 
                              value={form.visit_date7} 
                              onChange={handleChange} 
                            />
                             <div className="col-span-6 lg:col-span-2 flex items-end gap-1">
                              <Field
                                label="Systolic"
                                placeholder="BP"
                                className="w-full min-w-0"
                              />
                              <span className="h-10 flex items-center text-lg font-semibold text-slate-600 select-none">
                                /
                              </span>
                              <Field
                                label="Diastolic"
                                placeholder="BP"
                                className="w-full min-w-0"
                              />
                            </div>
                                                            
                            <Field 
                              label="Visit 8 (3rd tri)" 
                              type="date" 
                              className="col-span-3" 
                              name="visit_date8" 
                              value={form.visit_date8} 
                              onChange={handleChange} 
                            />
                             <div className="col-span-6 lg:col-span-2 flex items-end gap-1">
                              <Field
                                label="Systolic"
                                placeholder="BP"
                                className="w-full min-w-0"
                              />
                              <span className="h-10 flex items-center text-lg font-semibold text-slate-600 select-none">
                                /
                              </span>
                              <Field
                                label="Diastolic"
                                placeholder="BP"
                                className="w-full min-w-0"
                              />
                            </div>      
                                                            
                            </div>
                              <div className="bg-[#f2f3fa] rounded-md py-2 px-3 text-xs font-medium uppercase space-y-2">
                                <div className="grid grid-cols-12 md:grid-cols-12 gap-4 divide-x divide-gray-300">
                                      <Radio_Field
                                        label="COMPLETED 8ANC?"
                                        name="ANC"
                                        value={form.ANC}
                                        className="col-span-5"
                                        onChange={(e) => setForm({ ...form, ANC: e.target.value })}
                                        options={[
                                                 { value: "yes", label: "yes" },
                                                 { value: "no", label: "No" },
                                                ]}
                                      /><Radio_Field
                                        label="with high / elevated BP?"
                                        name="elevatedbp"
                                        value={form.elevatedbp}
                                        className="col-span-5"
                                        onChange={(e) => setForm({ ...form, elevatedbp: e.target.value })}
                                        options={[
                                            { value: "yes", label: "yes" },
                                            { value: "no", label: "No" },
                                        ]}
                                        />
                           
                                      <Radio_Field
                                        label="IDENTIFIED WITH HIGH BP DANGER SIGNS & REFERRED?"
                                        name="HBPsigns"
                                        value={form.HBPsigns}
                                        className="col-span-5"
                                        onChange={(e) => setForm({ ...form, HBPsigns: e.target.value })}
                                        options={[
                                                  { value: "yes", label: "yes" },
                                                  { value: "no", label: "No" },
                                                ]}
                                      />
                                      <Field
                                        label="Date referred"
                                        type="date"
                                        className="col-span-8 lg:col-span-3"
                                        name="HBPdate"
                                        value={form.HBPdate}
                                        onChange={handleChange}
                                      />
                                      <Radio_Field
                                        label="WITH DANGER SIGNS?"
                                        name="Dangersigns"
                                        value={form.Dangersigns}
                                        className="col-span-5"
                                        onChange={(e) =>
                                          setForm({
                                            ...form,
                                            Dangersigns: e.target.value,
                                            Dangersigns1: e.target.value === "yes" ? form.Dangersigns1 : "",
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
                                        className={`col-span-6 transition-opacity ${
                                          form.Dangersigns !== "yes" ? "opacity-50 pointer-events-none select-none" : ""
                                        }`}
                                        value={form.Dangersigns1}
                                        disabled={form.Dangersigns !== "yes"}
                                        onChange={(e) => setForm({ ...form, Dangersigns1: e.target.value })}
                                        options={[
                                          { value: "Severe Headache", label: "Severe Headache" },
                                          { value: "Visual Disturbances", label: "Visual Disturbances" },
                                          { value: "Severe Epigastric Pain", label: "Severe Epigastric Pain" },
                                        ]}
                                      />
                                      <Radio_Field
                                        label="A. RESIDENT / B. TRANS-IN / C. TRANS-OUT BEFORE RECEIVING 8ANC"
                                        name="residency?"
                                        value={form.Residency}
                                        className="col-span-5"
                                        onChange={(e) => setForm({ ...form, Residency: e.target.value })}
                                        options={[
                                                  { value: "A. Resident", label: "A. Resident" },
                                                  { value: "B. Trans-In", label: "B. Trans-In" },
                                                  { value: "C. Trans-Out", label: "C. Trans-Out" },
                                                ]}
                                      />
                                       <Field
                                        label="Date"
                                        type="date"
                                        className="col-span-8 lg:col-span-3"
                                        name="Residencydate"
                                        value={form.Residencydate}
                                        onChange={handleChange}
                                       />
                                      <Field label="Weight (kg)" className="col-span-1" />
                                      <Field label="BMI" className="col-span-1" />
                                      <Field label="Nutrational Status" className="col-span-2" />
 
                          </div>
                          <br></br>
                              <div className="col-span-12 flex flex-col gap-2">
                              <div className="flex items-center gap-2 pb-1.5 border-b border-slate-300">
                               <Syringe className="h-6 w-6 shrink-0 text-pink-600" />
                                <h1 className="normal-case col-span-12 text-base font-bold gap-2">
                                 Immunization - Tetanus Diphtheria (TD) - Containing Vaccine Dates
                                  </h1>
                                <hr className="col-span-12 border-t border-gray-400" />
                                </div>
                            <div className="grid grid-cols-12 gap-4">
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
                              </div>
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
                            <div className="grid grid-cols-12 md:grid-cols-12 gap-4">
                              <Radio_Field
                                label="deworming tablet during 2nd trimester?"
                                name="deworm"
                                value={form.deworm}
                                className="col-span-6 lg:col-span-3"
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
                                className="col-span-2 :col-span-3"
                                name="dategiven"
                                value={form.dategiven}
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
                                className="col-span-4 lg:col-span-1"
                              />
                              <Field
                                label="Visit 1 (1st tri)"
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
                                label="Visit 2 (2nd tri)"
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
                                label="Visit 3 (2rd tri)"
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
                                label="Visit 4 (3rd tri)"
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
                                label="Visit 5 (3rd tri)"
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
                                label="Visit 6 (3rd tri)"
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
                                onChange={(e) => {
                                  const val = e.target.value;
                                  setForm({
                                    ...form,
                                    ifacomplete: val,
                                    datecompleted: val === "yes" ? form.datecompleted : "",
                                  });
                                }}
                                options={[
                                  { value: "yes", label: "yes" },
                                  { value: "no", label: "No" },
                                ]}
                              /> <Field
                                label="If yes, Date completed"
                                type="date"
                                className="col-span-8 lg:col-span-3"
                                name="datecompleted"
                                value={form.datecompleted}
                                disabled={form.ifacomplete !== "yes"}
                                onChange={handleChange}
                              />
                            </div>
                          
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
                                className="col-span-4 lg:col-span-1"
                              />
                              <Field
                                label="Visit 1 (1st tri)"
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
                                label="Visit 2 (2nd tri)"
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
                                label="Visit 3 (2nd tri)"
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
                                label="Visit 4 (3rd tri)"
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
                                label="Visit 5 (3rd tri)"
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
                                label="Visit 6 (3rd tri)"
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
                                 onChange={(e) => {
                                  const val = e.target.value;
                                  setForm({
                                    ...form,
                                    Micronutcomplete: val,
                                    datecompleted1: val === "yes" ? form.datecompleted1 : "",
                                  });
                                }}
                                options={[
                                  { value: "yes", label: "yes" },
                                  { value: "no", label: "No" },
                                ]}
                              />
                              <Field
                                label="If yes, Date completed"
                                type="date"
                                className="col-span-8 lg:col-span-3"
                                name="datecompleted1"
                                value={form.datecompleted1}
                                disabled={form.Micronutcomplete !== "yes"}
                                onChange={handleChange}
                              />
                              </div>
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
                                className="col-span-4 lg:col-span-1"
                              />
                              <Field
                                label="Visit 2 (2nd tri)"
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
                                label="Visit 3 (2nd tri)"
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
                                label="Visit 4 (3rd tri)"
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
                                onChange={(e) => {
                                  const val = e.target.value;
                                  setForm({
                                    ...form,
                                    Calciumcomplete: val,
                                    datecompleted2: val === "yes" ? form.datecompleted2 : "",
                                  });
                                }}
                                options={[
                                  { value: "yes", label: "yes" },
                                  { value: "no", label: "No" },
                                ]}
                              />
                              <Field
                                label="If yes, Date completed"
                                type="date"
                                className="col-span-8 lg:col-span-3"
                                name="datecompleted2"
                                value={form.datecompleted2}
                                disabled={form.Calciumcomplete !== "yes"}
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
                            <div className="grid grid-cols-12 items-end gap-2 bg-[#f2f3fa] rounded-md py-2 px-2 text-nowrap uppercase">
                              <div className="col-span-12">
                                <h2 className="text-xs font-medium">
                                  cbc / hgb & hct
                                </h2>
                              </div>
                              <Field
                                label="Date screened"
                                type="date"
                                className="col-span-3"
                                name="cbcdate"
                                value={form.cbcdate}
                                onChange={handleChange}
                              />
                              <Radio_Field
                                label="Result"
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
                            <div className="grid grid-cols-12 items-end gap-2 bg-[#f2f3fa] rounded-md py-2 px-2 text-nowrap uppercase">
                              <div className="col-span-12">
                                <h1 className="text-xs font-medium">
                                  GESTATIONAL DIABETES
                                </h1>
                              </div>
                              <Field
                                label="Date screened"
                                type="date"
                                className="col-span-3"
                                name="gestationaldate"
                                value={form.gestationaldate}
                                onChange={handleChange}
                              />
                              <Radio_Field
                                label="Result"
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
                            <div className="grid grid-cols-12 items-end gap-2 bg-[#f2f3fa] rounded-md py-2 px-2 text-nowrap uppercase">
                              <div className="col-span-12">
                                <h1 className="text-xs font-medium">
                                  hepatitis b
                                </h1>
                              </div>
                              <Field
                                label="Date screened"
                                type="date"
                                className="col-span-3"
                                name="hepatitisdate"
                                value={form.hepatitisdate}
                                onChange={handleChange}
                              />
                              <Radio_Field
                                label="Result"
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
                            <div className="grid grid-cols-12 items-end gap-2 bg-[#f2f3fa] rounded-md py-2 px-2 text-nowrap uppercase">
                              <div className="col-span-12">
                                <h1 className="text-xs font-medium">
                                  hiv
                                </h1>
                              </div>
                              <Field
                                label="Date screened"
                                type="date"
                                className="col-span-3"
                                name="hivdate"
                                value={form.hivdate}
                                onChange={handleChange}
                              />
                              <Radio_Field
                                label="Result"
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
                           <div className="grid grid-cols-12 items-end gap-2 bg-[#f2f3fa] rounded-md py-2 px-2 text-nowrap uppercase">
                                <div className="col-span-12">
                                  <h1 className="text-xs font-medium">syphilis</h1>
                                </div>

                                <Field
                                  label="Date screened"
                                  type="date"
                                  className="col-span-2"
                                  name="syphilisdate"
                                  value={form.syphilisdate}
                                  onChange={handleChange}
                                />

                                <Radio_Field
                                  label="Result"
                                  name="syphilischoice"
                                  value={form.syphilischoice}
                                  className="col-span-3"
                                  onChange={(e) =>
                                    setForm({
                                      ...form,
                                      syphilischoice: e.target.value,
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
                                  type="date"
                                  className="col-span-3"
                                  name="confirmatory_date"
                                  value={form.confirmatory_date}
                                  onChange={handleChange}
                                />

                                <Radio_Field
                                  label="Result"
                                  name="confirmatorychoice"
                                  value={form.confirmatorychoice}
                                  className="col-span-3"
                                  onChange={(e) =>
                                    setForm({
                                      ...form,
                                      confirmatorychoice: e.target.value,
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
                                <Radio_Field
                                label="Given at least 1 dose of benzathine penicillin 2.4 mU at least 30 days prior to delivery?"
                                name="treatment"
                                value={form.treatment}
                                className="col-span-5"
                                onChange={(e) =>
                                  setForm({
                                    ...form,
                                    treatment: e.target.value,
                                  })
                                }
                                options={[
                                  { value: "yes", label: "yes" },
                                  { value: "no", label: "no" },
                                ]}
                              />
                              </div>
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
                                    value: "abortion/miscarriage",
                                    label: "abortion/miscarriage",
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

                              <div className="col-span-12 flex flex-col gap-2"></div>
                              <div className="grid grid-cols-12 gap-4">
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
                                label="Place of Delivery"
                                className="col-span-12 sm:col-span-6 lg:col-span-3"
                                name="pDelivery"
                                value={form.pDelivery}
                                onChange={(e) =>
                                  setForm({
                                    ...form,
                                    pDelivery: e.target.value,
                                    pDeliveryType: "", 
                                  })
                                }
                                options={[
                                  { value: "Health Facility", label: "Health Facility" },
                                  { value: "Non-health Facility", label: "Non-health Facility" },
                                ]}
                              />

                              <Select_Field
                                label={
                                  form.pDelivery === "Non-health Facility"
                                    ? "Non-health Facility Type"
                                    : "Facility Type"
                                }
                                className={`col-span-12 sm:col-span-6 lg:col-span-3 transition-opacity ${
                                  !form.pDelivery ? "pointer-events-none select-none opacity-65" : ""
                                }`}
                                name="pDeliveryType"
                                value={form.pDeliveryType}
                                disabled={!form.pDelivery}
                                onChange={handleChange}
                                options={
                                  form.pDelivery === "Non-health Facility"
                                    ? [
                                        { value: "1 - Home", label: "1 - Home" },
                                        {
                                          value: "2 - Others (including emergency transport)",
                                          label: "2 - Others (including emergency transport)",
                                        },
                                      ]
                                    : [
                                        { value: "1 - Public", label: "1 - Public" },
                                        { value: "2 - Private", label: "2 - Private" },
                                      ]
                                }
                              />

                              <Select_Field
                                label="Birth Attendant"
                                className="col-span-12 sm:col-span-6 lg:col-span-3"
                                name="birthAttendant"
                                value={form.birthAttendant}
                                onChange={(e) =>
                                  setForm({
                                    ...form,
                                    birthAttendant: e.target.value,
                                    Otherfield: e.target.value === "Others" ? form.Otherfield : "",
                                  })
                                }
                                options={[
                                  { value: "Doctor", label: "MD - Doctor" },
                                  { value: "Nurse", label: "RN - Nurse" },
                                  { value: "Midwife", label: "MW - Midwife" },
                                  { value: "Others", label: "O - Others" },
                                ]}
                              />

                              <Field
                                label="Specify Other Birth Attendant"
                                type="text"
                                className={`col-span-12 sm:col-span-6 lg:col-span-3 transition-opacity ${
                                  form.birthAttendant !== "Others"
                                    ? "pointer-events-none select-none opacity-65"
                                    : ""
                                }`}
                                name="Otherfield"
                                value={form.Otherfield}
                                disabled={form.birthAttendant !== "Others"}
                                onChange={handleChange}
                                placeholder="e.g., Hilot / Traditional Birth Attendant"
                              />
                              </div>
                              <Field
                                label="REMARKS/ACTION TAKEN"
                                className="col-span-12"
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
                              type="date"
                              className="col-span-6 lg:col-span-3"
                              name="postvisit_date1"
                              value={form.postvisit_date1}
                              onChange={handleChange}
                            />
                            <div className="col-span-6 lg:col-span-2 flex items-end gap-1">
                              <Field
                                label="Systolic"
                                placeholder="BP"
                                className="w-full min-w-0"
                              />
                              <span className="h-10 flex items-center text-lg font-semibold text-slate-600 select-none">
                                /
                              </span>
                              <Field
                                label="Diastolic"
                                placeholder="BP"
                                className="w-full min-w-0"
                              />
                            </div>

                            <Field
                              label="Visit 2 (on day 3)"
                              type="date"
                              className="col-span-6 lg:col-span-3"
                              name="postvisit_date2"
                              value={form.postvisit_date2}
                              onChange={handleChange}
                            />
                           
                          <div className="col-span-6 lg:col-span-2 flex items-end gap-1">
                            <Field
                              label="Systolic"
                              placeholder="BP"
                              className="w-full min-w-0"
                            />
                            <span className="h-10 flex items-center text-lg font-semibold text-slate-600 select-none">
                              /
                            </span>
                            <Field
                              label="Diastolic"
                              placeholder="BP"
                              className="w-full min-w-0"
                            />
                          </div>

                            <Field 
                              label="Visit 3 (between 7-14 days)" 
                              type="date" 
                              className="col-span-3" 
                              name="postvisit_date3" 
                              value={form.postvisit_date3} 
                              onChange={handleChange} 
                            />
                            <div className="col-span-6 lg:col-span-2 flex items-end gap-1">
                              <Field
                                label="Systolic"
                                placeholder="BP"
                                className="w-full min-w-0"
                              />
                              <span className="h-10 flex items-center text-lg font-semibold text-slate-600 select-none">
                                /
                              </span>
                              <Field
                                label="Diastolic"
                                placeholder="BP"
                                className="w-full min-w-0"
                              />
                            </div>

                            <Field 
                              label="Visit 4 (6 weeks after birth)" 
                              type="date" 
                              className="col-span-3" 
                              name="visit_date4" 
                              value={form.postvisit_date4} 
                              onChange={handleChange} 
                              />
                            <div className="col-span-6 lg:col-span-2 flex items-end gap-1">
                              <Field
                                label="Systolic"
                                placeholder="BP"
                                className="w-full min-w-0"
                              />
                              <span className="h-10 flex items-center text-lg font-semibold text-slate-600 select-none">
                                /
                              </span>
                              <Field
                                label="Diastolic"
                                placeholder="BP"
                                className="w-full min-w-0"
                              />
                            </div>                        
                                                           
                          </div>
                          <div className="bg-[#f2f3fa] rounded-md py-2 px-3 text-xs font-medium uppercase space-y-2">
                          <div className="grid grid-cols-12 md:grid-cols-12 gap-4 divide-x divide-gray-300">
                          <Radio_Field
                          label="COMPLETED 8ANC?"
                          name="postANC"
                          value={form.postANC}
                          className="col-span-5"
                          onChange={(e) => setForm({ ...form, postANC: e.target.value })}
                          options={[
                              { value: "yes", label: "yes" },
                              { value: "no", label: "No" },
                          ]}
                          />
                          <Radio_Field
                          label="with high / elevated BP?"
                          name="postelevatedbp"
                          value={form.postelevatedbp}
                          className="col-span-5"
                          onChange={(e) => setForm({ ...form, postelevatedbp: e.target.value })}
                          options={[
                              { value: "yes", label: "yes" },
                              { value: "no", label: "No" },
                          ]}
                          />
                          <Radio_Field
                          label="IDENTIFIED WITH HIGH BP DANGER SIGNS & REFERRED?"
                          name="postHBPsigns"
                          value={form.postHBPsigns}
                          className="col-span-5"
                           onChange={(e) => {
                                  setForm({
                                    ...form,
                                    postHBPsigns: e.target.value
                                  });
                                }}
                          options={[
                              { value: "yes", label: "yes" },
                              { value: "no", label: "No" },
                          ]}
                          />
                           <Field
                                label="Date referred"
                                type="date"
                                className="col-span-8 lg:col-span-3"
                                name="postHBPdate"
                                value={form.postHBPdate}
                                onChange={handleChange}
                              />
                          <Radio_Field
                          label="WITH DANGER SIGNS?"
                          name="postDangersigns"
                          value={form.postDangersigns}
                          className="col-span-5"
                           onChange={(e) =>
                                setForm({
                                  ...form,
                                  postDangersigns: e.target.value,
                                  postDangersigns1: e.target.value === "yes" ? form.postDangersigns1 : "",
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
                          className={`col-span-6 transition-opacity ${
                            form.postDangersigns !== "yes" ? "opacity-50 pointer-events-none select-none" : ""
                          }`}
                          disabled={form.postDangersigns !== "yes"}
                          onChange={(e) => setForm({ ...form, postDangersigns1: e.target.value })}
                          options={[
                              { value: "Severe Headache", label: "Severe Headache" },
                              { value: "Visual Disturbances", label: "Visual Disturbances" },
                              { value: "Severe Epigastric Pain", label: "Severe Epigastric Pain" },
                          ]}
                          />
                          <Radio_Field
                          label="A. RESIDENT / B. TRANS-IN / C. TRANS-OUT BEFORE RECEIVING 8ANC"
                          name="postResidency"
                          value={form.postResidency}
                          className="col-span-5"
                          onChange={(e) => setForm({ ...form, postResidency: e.target.value })}
                          options={[
                              { value: "A. Resident", label: "A. Resident" },
                              { value: "B. Trans-In", label: "B. Trans-In" },
                              { value: "C. Trans-Out", label: "C. Trans-Out" },
                          ]}
                          />
                          <Field
                                label="Date"
                                type="date"
                                className="col-span-8 lg:col-span-3"
                                name="postResidencydate"
                                value={form.postResidencydate}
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
                                className="col-span-1 "  
                              />
                              <Field 
                                label="Visit 1" 
                                type="date" 
                                className="col-span-3" 
                                name="postifa1" 
                                value={form.postifa1} onChange={handleChange} 
                              />
                                                                                      
                              <Field 
                                label="tabs" 
                                placeholder="No." 
                                className="col-span-1 "  
                              />
                              <Field 
                                label="Visit 2" 
                                type="date" 
                                className="col-span-3" 
                                name="postifa2" 
                                value={form.postifa2} onChange={handleChange} 
                              />
                                                                                          
                              <Field 
                                label="tabs" 
                                placeholder="No." 
                                className="col-span-1 "  
                              />
                              <Field 
                                label="Visit 3" 
                                type="date" 
                                className="col-span-3" 
                                name="postifa3" 
                                value={form.postifa3} onChange={handleChange} 
                              />

                               <Radio_Field
                                label="ifa completed?"
                                name="postifacomplete"
                                value={form.postifacomplete}
                                className="col-span-12 lg:col-span-5"
                                onChange={(e) => {
                                  const val = e.target.value;
                                  setForm({
                                    ...form,
                                    postifacomplete: val,
                                    postdatecompleted: val === "yes" ? form.postdatecompleted : "",
                                  });
                                }}
                                options={[
                                  { value: "yes", label: "yes" },
                                  { value: "no", label: "No" },
                                ]}
                              /> <Field
                                label="If yes, Date completed"
                                type="date"
                                className="col-span-8 lg:col-span-3"
                                name="postdatecompleted"
                                value={form.postdatecompleted}
                                disabled={form.postifacomplete !== "yes"}
                                onChange={handleChange}
                              />
                              <Radio_Field
                                label="Completed 200,000 I.U of Vitamin A Supplementation?"
                                name="vitAcomplete"
                                value={form.vitAcomplete}
                                className="col-span-12 lg:col-span-5"
                                onChange={(e) => {
                                  const val = e.target.value;
                                  setForm({
                                    ...form,
                                    vitAcomplete: val,
                                    vitAdatecompleted: val === "yes" ? form.vitAdatecompleted : "",
                                  });
                                }}
                                options={[
                                  { value: "yes", label: "yes" },
                                  { value: "no", label: "No" },
                                ]}
                              /> <Field
                                label="If yes, Date completed"
                                type="date"
                                className="col-span-8 lg:col-span-3"
                                name="vitAdatecompleted"
                                value={form.vitAdatecompleted}
                                disabled={form.vitAcomplete !== "yes"}
                                onChange={handleChange}
                              />
                              </div>
                              <Field
                                label="REMARKS/ACTION TAKEN"
                                className="col-span-12"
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
            <button className="rounded-lg bg-pink-600 px-4 py-2 text-sm font-medium text-white hover:bg-pink-700">
              Save entry
            </button>
          </div>
        </footer>
      </div>
    </div> 
  );
}
