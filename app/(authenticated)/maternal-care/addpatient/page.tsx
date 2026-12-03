"use client";

import React, { useState } from "react";
import { createClient } from "@/lib/supabase/client";
import DatabaseInterface, { Data } from "@/lib/utils/db/DatabaseInterface";
import SupabaseDB from "@/lib/utils/db/SupabaseDB";
import AuthenticationInterface from "@/lib/utils/auth/AuthenticationInterface";
import SupabaseAuth from "@/lib/utils/auth/SupabaseAuth";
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
import { Field, RadioField, SelectField } from "@/components/forms/form-fields";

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
type Check = { message: string; soft?: boolean } | null;

// Runs on every keystroke: strips characters that are never allowed.
const sanitizeName = (raw: string): Sanitized => {
  const value = raw.replace(/\d/g, "");
  return value !== raw
    ? { value, notice: "Numbers are not allowed in names." }
    : { value };
};

// Digits with at most one decimal place (e.g. 170.5).
const sanitizeDecimal = (raw: string): Sanitized => {
  const cleaned = raw.replace(/[^\d.]/g, "");
  const [intPart, ...rest] = cleaned.split(".");
  const int = intPart.replace(/^0+(?=\d)/, "").slice(0, 3);
  const value = rest.length ? `${int}.${rest.join("").slice(0, 1)}` : int;
  return cleaned !== raw
    ? { value, notice: "Numbers only (no negative values or letters)." }
    : { value };
};

const SANITIZERS: Record<string, (raw: string) => Sanitized> = {
  last_name: sanitizeName,
  first_name: sanitizeName,
  middle_initial: sanitizeName,
  height_cm: sanitizeDecimal,
  weight_kg: sanitizeDecimal,
};

// Rule checks on the current value. `soft` errors only show once the user
// leaves the field, because the value may still be on its way to being valid
// (e.g. typing "1" on the way to "150").
function checkField(name: string, v: string): Check {
  if (!v) return null;
  const n = Number(v);
  switch (name) {
    case "height_cm":
      if (Number.isNaN(n)) return { message: "Enter a valid height.", soft: true };
      if (n > 270) return { message: "Height must be between 81 and 270 cm." };
      if (n < 81) return { message: "Height must be between 81 and 270 cm.", soft: true };
      return null;
    case "weight_kg":
      if (Number.isNaN(n)) return { message: "Enter a valid weight.", soft: true };
      if (n <= 30) return { message: "Weight must be above 30 kg.", soft: true };
      return null;
  }
  return null;
}

const EMPTY_FIELDS = {
  // Additional fields required for complete form binding and validation
  gravida: "",
  parity: "",
  age: "",
  bmi: "",
  iron_regimen: "",
  systolic1: "",
  diastolic1: "",
  systolic2: "",
  diastolic2: "",
  systolic3: "",
  diastolic3: "",
  systolic4: "",
  diastolic4: "",
  systolic5: "",
  diastolic5: "",
  systolic6: "",
  diastolic6: "",
  systolic7: "",
  diastolic7: "",
  systolic8: "",
  diastolic8: "",
  prenatal_weight: "",
  prenatal_bmi: "",
  prenatal_remarks: "",
  ifa_tabs1: "",
  ifa_tabs2: "",
  ifa_tabs3: "",
  ifa_tabs4: "",
  ifa_tabs5: "",
  ifa_tabs6: "",
  mm_tabs1: "",
  mm_tabs2: "",
  mm_tabs3: "",
  mm_tabs4: "",
  mm_tabs5: "",
  mm_tabs6: "",
  calcium_tabs1: "",
  calcium_tabs2: "",
  calcium_tabs3: "",
  weight_class: "",
  delivery_remarks: "",
  post_systolic1: "",
  post_diastolic1: "",
  post_systolic2: "",
  post_diastolic2: "",
  post_systolic3: "",
  post_diastolic3: "",
  post_systolic4: "",
  post_diastolic4: "",
  post_ifa_tabs1: "",
  post_ifa_tabs2: "",
  post_ifa_tabs3: "",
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
  datecompleted1: "",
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
  vitAdatecompleted: "",
};

export default function AddPatientMaternalCare() {
  const [active, setActive] = useState(1);

  const [form, setForm] = useState(EMPTY_FIELDS);
  const [saveErrors, setSaveErrors] = useState<string[]>([]);
  const [saveMessage, setSaveMessage] = useState("");
  const [isSaving, setIsSaving] = useState(false);
  const [touched, setTouched] = useState<Record<string, boolean>>({});
  const [notices, setNotices] = useState<Record<string, string>>({});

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
          const dob = new Date(`${value}T00:00:00`);
          const today = new Date();
          let age = today.getFullYear() - dob.getFullYear();
          if (
            today.getMonth() < dob.getMonth() ||
            (today.getMonth() === dob.getMonth() &&
              today.getDate() < dob.getDate())
          )
            age--;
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
  }

  function errorFor(name: keyof typeof EMPTY_FIELDS): string {
    if (notices[name]) return notices[name];
    const check = checkField(name, form[name]);
    if (!check) return "";
    return !check.soft || touched[name] ? check.message : "";
  }

  function handleIronRegimenChange(regimen: "ifa" | "mm") {
    setForm((prev) => ({
      ...prev,
      iron_regimen: regimen,
      // Clear the inactive regimen so it cannot be accidentally submitted.
      ...(regimen === "ifa"
        ? {
            micronut1: "",
            micronut2: "",
            micronut3: "",
            micronut4: "",
            micronut5: "",
            micronut6: "",
            mm_tabs1: "",
            mm_tabs2: "",
            mm_tabs3: "",
            mm_tabs4: "",
            mm_tabs5: "",
            mm_tabs6: "",
            Micronutcomplete: "",
            datecompleted1: "",
          }
        : {
            ifa1: "",
            ifa2: "",
            ifa3: "",
            ifa4: "",
            ifa5: "",
            ifa6: "",
            ifa_tabs1: "",
            ifa_tabs2: "",
            ifa_tabs3: "",
            ifa_tabs4: "",
            ifa_tabs5: "",
            ifa_tabs6: "",
            ifacomplete: "",
            datecompleted: "",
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
  const calculatedAge = (() => {
  const dob = parseLocalDate(form.birth_date);
  if (!dob) return "";

  const now = new Date();
  let age = now.getFullYear() - dob.getFullYear();
  const hasHadBirthdayThisYear =
    now.getMonth() > dob.getMonth() ||
    (now.getMonth() === dob.getMonth() && now.getDate() >= dob.getDate());

  if (!hasHadBirthdayThisYear) {
    age--;
  }

  return age >= 0 ? String(age) : "";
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
  const nutritional_status = (() => {
  const height = Number(form.height_cm);
  const weight = Number(form.weight_kg);
  if (!height || !weight || height <= 0 || weight <= 0) return "";

  const bmi = weight / (height / 100) ** 2;
  if (bmi < 18.5) return "Low";
  if (bmi >= 23) return "High";
  return "Normal";
})();
  const calculatedBirthWeight = (() => {
  const raw = String(form.birthweight ?? "").trim();
  if (!raw) return "C - Unknown";

  const birthweight = Number(raw);
  if (birthweight >= 2500) return "A - Normal";
  if (birthweight < 2500) return "B - Low";
  return "";
})();

  // Every problem with the form right now. Pure, so it can run on each render
  // and drive the live indicator in the sidebar.
  function collectErrors() {
    const errors: string[] = [];
    const required: [keyof typeof form, string][] = [
      ["last_name", "Last name"],
      ["first_name", "First name"],
      ["address", "Complete address"],
      ["birth_date", "Date of birth"],
      ["sex", "Sex"],
    ];
    required.forEach(([key, label]) => {
      if (!String(form[key] ?? "").trim()) errors.push(`${label} is required.`);
    });

    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const dob = parseLocalDate(form.birth_date);
    if (dob && dob > today)
      errors.push("Date of birth cannot be in the future.");
    if (dob && !calculatedAge) errors.push("Date of birth is invalid.");
    const lmpDate = parseLocalDate(form.lmp);
    const eddDate = parseLocalDate(form.edd);
    if (lmpDate && lmpDate > today) errors.push("LMP cannot be in the future.");
    if (form.lmp && !lmpDate) errors.push("LMP must be a valid date.");
    if (form.edd && !eddDate) errors.push("EDD must be a valid date.");
    if (lmpDate && eddDate && eddDate <= lmpDate)
      errors.push("EDD must be later than LMP.");
    if (lmpDate && eddDate) {
      const expectedEdd = new Date(lmpDate);
      expectedEdd.setDate(expectedEdd.getDate() + 280);
      const expectedEddValue = `${expectedEdd.getFullYear()}-${String(expectedEdd.getMonth() + 1).padStart(2, "0")}-${String(expectedEdd.getDate()).padStart(2, "0")}`;
      if (expectedEddValue !== form.edd)
        errors.push(
          "EDD should be 280 days after LMP. Update LMP to recalculate EDD.",
        );
    }

    const wholeNumber = (value: string) => /^\d+$/.test(value);
    for (const [key, label] of [
      ["gravida", "Gravida"],
      ["parity", "Parity"],
    ] as const) {
      const value = form[key];
      if (
        value &&
        (!wholeNumber(value) || Number(value) < (key === "gravida" ? 1 : 0))
      )
        errors.push(
          `${label} must be a ${key === "gravida" ? "positive" : "non-negative"} whole number.`,
        );
    }
    if (
      form.gravida &&
      form.parity &&
      Number(form.parity) > Number(form.gravida)
    )
      errors.push("Parity cannot be greater than gravida.");
    for (const key of ["height_cm", "weight_kg"] as const) {
      const check = checkField(key, form[key]);
      if (check) errors.push(check.message);
    }

    const dateFields = Object.entries(form).filter(
      ([key, value]) => /date|visit_date|td[1-5]/i.test(key) && value,
    );
    dateFields.forEach(([key, value]) => {
      const d = parseLocalDate(String(value));
      if (!d) errors.push(`${key.replaceAll("_", " ")} must be a valid date.`);
      else if (d > today)
        errors.push(`${key.replaceAll("_", " ")} cannot be in the future.`);
    });

    const checkBp = (
      sysKey: keyof typeof form,
      diaKey: keyof typeof form,
      label: string,
    ) => {
      const sys = String(form[sysKey] ?? ""),
        dia = String(form[diaKey] ?? "");
      if (!!sys !== !!dia)
        errors.push(
          `${label}: enter both systolic and diastolic blood pressure.`,
        );
      for (const [v, n, min, max] of [
        [sys, "systolic", 50, 300],
        [dia, "diastolic", 30, 200],
      ] as const) {
        if (v && (!wholeNumber(v) || Number(v) < min || Number(v) > max))
          errors.push(
            `${label}: ${n} must be a whole number from ${min} to ${max}.`,
          );
      }
    };
    for (let i = 1; i <= 8; i++)
      checkBp(
        `systolic${i}` as keyof typeof form,
        `diastolic${i}` as keyof typeof form,
        `Prenatal visit ${i}`,
      );
    for (let i = 1; i <= 4; i++)
      checkBp(
        `post_systolic${i}` as keyof typeof form,
        `post_diastolic${i}` as keyof typeof form,
        `Postpartum visit ${i}`,
      );

    const conditionalDate = (answer: string, date: string, label: string) => {
      if (answer === "yes" && !date)
        errors.push(`${label}: provide the date when Yes is selected.`);
    };
    conditionalDate(form.deworm, form.dategiven, "Deworming");
    conditionalDate(form.HBPsigns, form.HBPdate, "Prenatal high-BP referral");
    conditionalDate(
      form.Residency === "B. Trans-In" || form.Residency === "C. Trans-Out"
        ? "yes"
        : "no",
      form.Residencydate,
      "Prenatal transfer",
    );
    conditionalDate(
      form.postHBPsigns,
      form.postHBPdate,
      "Postpartum high-BP referral",
    );
    conditionalDate(
      form.postResidency === "B. Trans-In" ||
        form.postResidency === "C. Trans-Out"
        ? "yes"
        : "no",
      form.postResidencydate,
      "Postpartum transfer",
    );
    if (form.iron_regimen === "ifa")
      conditionalDate(form.ifacomplete, form.datecompleted, "IFA completion");
    if (form.iron_regimen === "mm")
      conditionalDate(
        form.Micronutcomplete,
        form.datecompleted1,
        "MM completion",
      );
    conditionalDate(
      form.Calciumcomplete,
      form.datecompleted2,
      "Calcium completion",
    );
    conditionalDate(
      form.postifacomplete,
      form.postdatecompleted,
      "Postpartum IFA completion",
    );
    conditionalDate(
      form.vitAcomplete,
      form.vitAdatecompleted,
      "Vitamin A completion",
    );
    if (form.Dangersigns === "yes" && !form.Dangersigns1)
      errors.push("Select at least one prenatal danger sign.");
    if (form.postDangersigns === "yes" && !form.postDangersigns1)
      errors.push("Select at least one postpartum danger sign.");

    // Visit dates must be entered in chronological order when multiple visits are recorded.
    const checkChronological = (keys: string[], label: string) => {
      const entered = keys
        .map((key) => ({
          key,
          date: parseLocalDate(String(form[key as keyof typeof form] ?? "")),
        }))
        .filter((item): item is { key: string; date: Date } => !!item.date);
      for (let i = 1; i < entered.length; i++) {
        if (entered[i].date < entered[i - 1].date) {
          errors.push(
            `${label} dates must be in chronological order (${entered[i - 1].key.replaceAll("_", " ")} before ${entered[i].key.replaceAll("_", " ")}).`,
          );
        }
      }
    };
    checkChronological(
      Array.from({ length: 8 }, (_, i) => `visit_date${i + 1}`),
      "Prenatal visit",
    );
    checkChronological(
      Array.from({ length: 4 }, (_, i) => `postvisit_date${i + 1}`),
      "Postpartum visit",
    );
    checkChronological(["td1", "td2", "td3", "td4", "td5"], "TD vaccine");

    // A screening result and its screening date are a pair.
    const labPairs = [
      ["cbcdate", "cbcchoice", "CBC / Hgb & Hct"],
      ["gestationaldate", "gestationalchoice", "Gestational diabetes"],
      ["hepatitisdate", "hepatitischoice", "Hepatitis B"],
      ["hivdate", "hivchoice", "HIV"],
      ["syphilisdate", "syphilischoice", "Syphilis"],
      ["confirmatory_date", "confirmatorychoice", "Syphilis confirmatory test"],
    ] as const;
    for (const [dateKey, resultKey, label] of labPairs) {
      const hasDate = !!form[dateKey],
        hasResult = !!form[resultKey];
      if (hasDate !== hasResult)
        errors.push(`${label}: enter both the screening date and result.`);
    }
    if (form.confirmatory_date && !form.syphilisdate)
      errors.push(
        "Enter the initial syphilis screening date before the confirmatory test.",
      );
    if (form.treatment === "yes" && !form.syphilischoice)
      errors.push(
        "Record the syphilis screening result before recording treatment.",
      );

    // Validate supplement tablet counts without imposing a clinical target quantity.
    const ironQuantityKeys =
      form.iron_regimen === "ifa"
        ? ([
            "ifa_tabs1",
            "ifa_tabs2",
            "ifa_tabs3",
            "ifa_tabs4",
            "ifa_tabs5",
            "ifa_tabs6",
          ] as const)
        : form.iron_regimen === "mm"
          ? ([
              "mm_tabs1",
              "mm_tabs2",
              "mm_tabs3",
              "mm_tabs4",
              "mm_tabs5",
              "mm_tabs6",
            ] as const)
          : ([] as const);
    const quantityKeys = [
      ...ironQuantityKeys,
      "calcium_tabs1",
      "calcium_tabs2",
      "calcium_tabs3",
      "post_ifa_tabs1",
      "post_ifa_tabs2",
      "post_ifa_tabs3",
    ] as const;
    for (const key of quantityKeys) {
      const value = form[key];
      if (value && (!wholeNumber(value) || Number(value) <= 0))
        errors.push(
          `${key.replaceAll("_", " ")} must be a positive whole number.`,
        );
    }

    // Delivery is optional while the client is still pregnant. Once any delivery data is entered,
    // require the related details so a partial delivery record is not silently accepted.
    const deliveryKeys = [
      form.delOutcome,
      form.deltype,
      form.dateofdel,
      form.timeofdel,
      form.gender,
      form.birthweight,
      form.pDelivery,
      form.pDeliveryType,
      form.birthAttendant,
    ];
    if (deliveryKeys.some(Boolean)) {
      const deliveryRequired: [string, string][] = [
        [form.delOutcome, "Delivery outcome"],
        [form.deltype, "Delivery type"],
        [form.dateofdel, "Date of delivery"],
        [form.timeofdel, "Time of delivery"],
        [form.gender, "Newborn sex"],
        [form.birthweight, "Birth weight"],
        [form.pDelivery, "Place of delivery"],
        [form.pDeliveryType, "Facility type"],
        [form.birthAttendant, "Birth attendant"],
      ];
      deliveryRequired.forEach(([value, label]) => {
        if (!value)
          errors.push(
            `${label} is required when delivery information is entered.`,
          );
      });
      if (
        form.birthweight &&
        (!/^\d+$/.test(form.birthweight) ||
          Number(form.birthweight) < 100 ||
          Number(form.birthweight) > 8000)
      )
        errors.push(
          "Birth weight must be a whole number from 100 to 8,000 grams.",
        );
      if (form.birthAttendant === "Others" && !form.Otherfield.trim())
        errors.push("Specify the other birth attendant.");
      const deliveryDate = parseLocalDate(form.dateofdel);
      if (deliveryDate && form.assessment_date) {
        const assessmentDate = parseLocalDate(form.assessment_date);
        if (assessmentDate && deliveryDate < assessmentDate)
          errors.push("Date of delivery cannot be before the assessment date.");
      }
    }
    

    return errors;
  }

  const issues = collectErrors();

  // Gate for Save: reveals inline errors and jumps to the first affected part.
  function validateForm() {
    const errors = collectErrors();
    if (errors.length === 0) return true;
    setTouched((prev) => ({ ...prev, height_cm: true, weight_kg: true }));
    const section = errors.some((e) => /postpartum/i.test(e))
      ? 6
      : errors.some((e) =>
            /prenatal|blood pressure|danger sign|referral|transfer|completion/i.test(
              e,
            ),
          )
        ? 2
        : 1;
    setActive(section);
    return false;
  }
  async function getPatient() {
    const { data, error } = await (db as SupabaseDB).rpc("exists_in_patients", {
      p_first_name: form.first_name.trim(),
      p_middle_name: form.middle_initial.trim() || null,
      p_lastname: form.last_name.trim(),
      p_suffix: null,
      p_sex: form.sex,
      p_birth_date: form.birth_date,
    });
    if (error) throw error;
    return Boolean(data?.[0]);
  }

  async function getPatientWithId() {
    const { data, error } = await (db as SupabaseDB).rpc(
      "exists_in_patients_return_id",
      {
        p_first_name: form.first_name.trim(),
        p_middle_name: form.middle_initial.trim() || null,
        p_lastname: form.last_name.trim(),
        p_suffix: null,
        p_sex: form.sex,
        p_birth_date: form.birth_date,
      },
    );
    if (error) throw error;
    return data;
  }

  async function insertPatient() {
    const { data, error } = await (db as SupabaseDB).rpc("insert_someone", {
      p_first_name: form.first_name.trim(),
      p_last_name: form.last_name.trim(),
      p_middle_name: form.middle_initial.trim() || null,
      p_birth_date: form.birth_date,
      p_suffix: null,
      p_sex: form.sex,
      p_contact_number: null,
      p_address: form.address.trim(),
    });
    if (error) throw error;
    return data;
  }

  const getScalarId = (value: unknown, key: string): number => {
    const candidate = Array.isArray(value)
      ? value[0] && typeof value[0] === "object"
        ? (value[0] as Record<string, unknown>)[key]
        : value[0]
      : value && typeof value === "object"
        ? (value as Record<string, unknown>)[key]
        : value;
    const id = Number(candidate);
    if (!Number.isSafeInteger(id) || id <= 0)
      throw new Error(`Could not resolve ${key}.`);
    return id;
  };

  const insertChecked = async (table: string, row: Record<string, unknown>) => {
    const result = (await db.insert(table, row as Data, true)) as {
      data?: unknown;
      error?: unknown;
    };
    if (result.error) throw result.error;
    return result.data;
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

  async function submitFieldData() {
    const orNull = (value: string | undefined) =>
      value === "" || value == null ? null : value;
    const asNumberOrNull = (value: string | undefined) =>
      value ? Number(value) : null;
    const residencyCode = (value: string) =>
      value.startsWith("B.") ? "B" : value.startsWith("C.") ? "C" : "A";
    // IFA and MM are mutually exclusive; the form stores the selected regimen.

    let patientId: number;
    if (await getPatient())
      patientId = getScalarId(await getPatientWithId(), "patient_id");
    else patientId = getScalarId(await insertPatient(), "patient_id");

    const auth: AuthenticationInterface = new SupabaseAuth(supabase);
    const userId = await (auth as SupabaseAuth).getUserId();
    if (!userId)
      throw new Error("You must be signed in to save a Maternal Care record.");

    const deliveryEntered = Boolean(
      form.delOutcome ||
      form.deltype ||
      form.dateofdel ||
      form.timeofdel ||
      form.birthweight,
    );
    const deliveredAt =
      deliveryEntered && form.dateofdel && form.timeofdel
        ? new Date(`${form.dateofdel}T${form.timeofdel}:00+08:00`).toISOString()
        : null;
    const outcomeMap: Record<string, string> = {
      "Full term": "FT",
      "Pre term": "PT",
      "fatal death": "FD",
      "abortion/miscarriage": "AB",
    };
    const deliveryTypeMap: Record<string, string> = {
      "cesarean section": "CS",
      "vaginal delivery": "VD",
      "combines vaginal cesarean": "CVCD",
    };
    const attendantMap: Record<string, string> = {
      Doctor: "MD",
      Nurse: "RN",
      Midwife: "MW",
      Others: "O",
    };
    const placeCode = form.pDeliveryType
      ? Number(form.pDeliveryType.slice(0, 1))
      : null;
    const facilityType =
      form.pDelivery === "Health Facility" ? placeCode : null;
    const nonFacilityPlace =
      form.pDelivery === "Non-health Facility" ? placeCode : null;
    const ironRegimen = form.iron_regimen || null;
    const ageAtRegistration = ageOnDate(
      form.birth_date,
      form.assessment_date ||
        new Date().toLocaleDateString("en-CA", { timeZone: "Asia/Manila" }),
    );
    if (!Number.isInteger(ageAtRegistration) || ageAtRegistration <= 0)
      throw new Error(
        "The patient's age at registration must be a positive whole number.",
      );

    const mainResult = await insertChecked("maternal_care", {
      patient_id: patientId,
      ...(form.assessment_date
        ? { date_registered: form.assessment_date }
        : {}),
      age_at_registration: ageAtRegistration,
      lmp: orNull(form.lmp),
      edd: orNull(form.edd),
      gravida: asNumberOrNull(form.gravida),
      parity: asNumberOrNull(form.parity),
      bmi: calculatedBmi ? Number(calculatedBmi) : null,
      prenatal_residency: residencyCode(form.Residency),
      prenatal_transfer_date: orNull(form.Residencydate),
      postpartum_residency: residencyCode(form.postResidency),
      postpartum_transfer_date: orNull(form.postResidencydate),
      status: deliveryEntered ? "delivered" : "active",
      remarks:
        [
          form.prenatal_remarks && `Prenatal: ${form.prenatal_remarks}`,
          form.postpartum_remarks && `Postpartum: ${form.postpartum_remarks}`,
        ]
          .filter(Boolean)
          .join("\n") || null,
      iron_regimen: ironRegimen,
      iron_completed_on:
        ironRegimen === "ifa"
          ? orNull(form.datecompleted)
          : ironRegimen === "mm"
            ? orNull(form.datecompleted1)
            : null,
      calcium_completed_on: orNull(form.datecompleted2),
      pnc_ifa_completed_on: orNull(form.postdatecompleted),
      vitamin_a_completed_on: orNull(form.vitAdatecompleted),
      delivered_at: deliveredAt,
      delivery_outcome: deliveredAt
        ? (outcomeMap[form.delOutcome] ?? null)
        : null,
      delivery_type: deliveredAt
        ? (deliveryTypeMap[form.deltype] ?? null)
        : null,
      baby_sex: deliveredAt
        ? form.gender === "Male"
          ? "M"
          : form.gender === "Female"
            ? "F"
            : null
        : null,
      birth_weight_g: deliveredAt ? Number(form.birthweight) : null,
      facility_type: deliveredAt ? facilityType : null,
      non_facility_place: deliveredAt ? nonFacilityPlace : null,
      birth_attendant: deliveredAt
        ? (attendantMap[form.birthAttendant] ?? null)
        : null,
      birth_attendant_other:
        deliveredAt && form.birthAttendant === "Others"
          ? orNull(form.Otherfield)
          : null,
      delivery_remarks: orNull(form.delivery_remarks),
    });
    const maternalCareId = getScalarId(mainResult, "maternal_care_id");

    // Each entered prenatal/postpartum visit is saved as its own row.
    const visitRows: Record<string, unknown>[] = [];
    const firstPrenatalVisit = Array.from({ length: 8 }, (_, i) => i + 1).find(
      (i) => Boolean(form[`visit_date${i}` as keyof typeof form]),
    );
    const firstPostpartumVisit = Array.from(
      { length: 4 },
      (_, i) => i + 1,
    ).find((i) => Boolean(form[`postvisit_date${i}` as keyof typeof form]));
    for (let i = 1; i <= 8; i++) {
      const date = form[`visit_date${i}` as keyof typeof form];
      if (date)
        visitRows.push({
          maternal_care_id: maternalCareId,
          phase: "prenatal",
          visit_no: i,
          visit_date: date,
          bp_systolic: asNumberOrNull(
            form[`systolic${i}` as keyof typeof form],
          ),
          bp_diastolic: asNumberOrNull(
            form[`diastolic${i}` as keyof typeof form],
          ),
          referred_on: i === firstPrenatalVisit ? orNull(form.HBPdate) : null,
          remarks:
            i === firstPrenatalVisit
              ? [
                  form.Dangersigns === "yes"
                    ? `Danger signs: ${form.Dangersigns1}`
                    : null,
                  form.HBPsigns === "yes"
                    ? "High-BP danger signs; referred"
                    : null,
                ]
                  .filter(Boolean)
                  .join("; ") || null
              : null,
        });
    }
    for (let i = 1; i <= 4; i++) {
      const date = form[`postvisit_date${i}` as keyof typeof form];
      if (date)
        visitRows.push({
          maternal_care_id: maternalCareId,
          phase: "postpartum",
          visit_no: i,
          visit_date: date,
          bp_systolic: asNumberOrNull(
            form[`post_systolic${i}` as keyof typeof form],
          ),
          bp_diastolic: asNumberOrNull(
            form[`post_diastolic${i}` as keyof typeof form],
          ),
          referred_on:
            i === firstPostpartumVisit ? orNull(form.postHBPdate) : null,
          remarks:
            i === firstPostpartumVisit
              ? [
                  form.postDangersigns === "yes"
                    ? `Danger signs: ${form.postDangersigns1}`
                    : null,
                  form.postHBPsigns === "yes"
                    ? "High-BP danger signs; referred"
                    : null,
                ]
                  .filter(Boolean)
                  .join("; ") || null
              : null,
        });
    }
    for (const row of visitRows) await insertChecked("maternal_visits", row);

    const supplementRows: Record<string, unknown>[] = [];
    for (let i = 1; i <= 5; i++)
      if (form[`td${i}` as keyof typeof form])
        supplementRows.push({
          maternal_care_id: maternalCareId,
          supplement: "td",
          visit_no: i,
          date_given: form[`td${i}` as keyof typeof form],
        });
    if (form.deworm === "yes" && form.dategiven)
      supplementRows.push({
        maternal_care_id: maternalCareId,
        supplement: "deworming",
        visit_no: 1,
        date_given: form.dategiven,
      });
    for (let i = 1; i <= 6; i++) {
      const date = ironRegimen
        ? form[
            `${ironRegimen === "mm" ? "micronut" : "ifa"}${i}` as keyof typeof form
          ]
        : "";
      const tablets = ironRegimen
        ? form[
            `${ironRegimen === "mm" ? "mm_tabs" : "ifa_tabs"}${i}` as keyof typeof form
          ]
        : "";
      if (ironRegimen && date)
        supplementRows.push({
          maternal_care_id: maternalCareId,
          supplement: "iron",
          visit_no: i,
          date_given: date,
          tablets: asNumberOrNull(tablets),
        });
    }
    for (let i = 1; i <= 3; i++) {
      const date = form[`calcium${i}` as keyof typeof form];
      const tablets = form[`calcium_tabs${i}` as keyof typeof form];
      if (date)
        supplementRows.push({
          maternal_care_id: maternalCareId,
          supplement: "calcium",
          visit_no: i + 1,
          date_given: date,
          tablets: asNumberOrNull(tablets),
        });
      const postDate = form[`postifa${i}` as keyof typeof form];
      const postTablets = form[`post_ifa_tabs${i}` as keyof typeof form];
      if (postDate)
        supplementRows.push({
          maternal_care_id: maternalCareId,
          supplement: "pnc_ifa",
          visit_no: i,
          date_given: postDate,
          tablets: asNumberOrNull(postTablets),
        });
    }
    if (form.vitAdatecompleted)
      supplementRows.push({
        maternal_care_id: maternalCareId,
        supplement: "vitamin_a",
        visit_no: 1,
        date_given: form.vitAdatecompleted,
      });
    for (const row of supplementRows)
      await insertChecked("maternal_supplements", row);

    const labRows: Record<string, unknown>[] = [];
    const addLab = (
      test: string,
      date: string,
      positive: boolean | null,
      extra: Record<string, unknown> = {},
    ) => {
      if (date)
        labRows.push({
          maternal_care_id: maternalCareId,
          test,
          date_screened: date,
          is_positive: positive,
          ...extra,
        });
    };
    addLab(
      "cbc",
      form.cbcdate,
      form.cbcchoice ? form.cbcchoice === "with anemia" : null,
    );
    addLab(
      "gdm",
      form.gestationaldate,
      form.gestationalchoice ? form.gestationalchoice === "positive" : null,
    );
    addLab(
      "hepb",
      form.hepatitisdate,
      form.hepatitischoice ? form.hepatitischoice === "reactive" : null,
    );
    addLab(
      "hiv",
      form.hivdate,
      form.hivchoice ? form.hivchoice === "reactive" : null,
    );
    addLab(
      "syphilis",
      form.syphilisdate,
      form.syphilischoice ? form.syphilischoice === "reactive" : null,
      {
        confirmatory_date: orNull(form.confirmatory_date),
        confirmatory_positive: form.confirmatorychoice
          ? form.confirmatorychoice === "positive"
          : null,
        treated_benzathine: form.treatment ? form.treatment === "yes" : null,
      },
    );
    for (const row of labRows) await insertChecked("prenatal_labs", row);

    console.log(
      `Maternal Care saved for patient ${patientId}, record ${maternalCareId}.`,
      { userId },
    );
    return true;
  }

  async function handleSaveEntry() {
    if (!validateForm() || isSaving) return;
    setIsSaving(true);
    setSaveMessage("Saving Maternal Care record...");
    try {
      const saved = await submitFieldData();
      if (!saved) return;
      setForm({ ...EMPTY_FIELDS });
      setTouched({});
      setNotices({});
      setSaveErrors([]);
      setSaveMessage("Maternal Care record saved successfully.");
      setActive(1);
    } catch (error) {
      console.error("Maternal Care save failed:", error);
      const message =
        error instanceof Error
          ? error.message
          : "An unexpected database error occurred.";
      setSaveErrors([message]);
      setSaveMessage(
        "Unable to complete the Maternal Care save. Check the error and database records before retrying.",
      );
    } finally {
      setIsSaving(false);
    }
  }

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
              <li key={`${i}-${issue}`}>{issue}</li>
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

  const total = PARTS.length;
  const pad = (n: number) => String(n).padStart(2, "0");

  // click on sidebar item or card header: open that partw
  function goTo(id: number) {
    setActive(id);
  }

  return (
    <div className="fixed inset-x-0 bottom-0 top-[48px] grid w-full grid-cols-1 grid-rows-[auto_1fr] gap-6 overflow-hidden bg-gradient-to-t from-pink-200 to-white p-6 md:grid-cols-[260px_1fr]">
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
                    className={`flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-left text-sm ${
                      active === p.id
                        ? "bg-pink-500 font-semibold text-white"
                        : "text-slate-600 hover:bg-pink-300"
                    }`}
                  >
                    {IconComponent && (
                      <IconComponent className="h-4 w-4 shrink-0" />
                    )}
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

      <div className="flex h-full min-h-0 flex-col md:row-start-2">
        {/* The sidebar is hidden on small screens, so show the indicator here instead. */}
        <div className="mb-3 md:hidden">{indicator}</div>
        <section className="no-scrollbar min-h-0 flex-1 space-y-4 overflow-y-auto pb-6">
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
                  className={`flex w-full items-center gap-2 px-4 py-2 text-left ${open ? "bg-pink-500 text-white" : "bg-slate-200"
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
                  className={`grid transition-all ease-in-out ${open ? "grid-rows-[1fr]" : "grid-rows-[0fr]"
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
                          
                          <div className="hidden lg:block lg:col-span-6" />
                          <Field
                            label="Last name"
                            className="col-span-12 sm:col-span-5"
                            name="last_name"
                            value={form.last_name}
                            onChange={handleChange}
                            onBlur={handleBlur}
                            error={errorFor("last_name")}
                            required
                          />
                          <Field
                            label="First name"
                            className="col-span-12 sm:col-span-5"
                            name="first_name"
                            value={form.first_name}
                            onChange={handleChange}
                            onBlur={handleBlur}
                            error={errorFor("first_name")}
                            required
                          />
                          <Field
                            label="M.I."
                            className="col-span-6 sm:col-span-2"
                            name="middle_initial"
                            value={form.middle_initial}
                            onChange={handleChange}
                            onBlur={handleBlur}
                            error={errorFor("middle_initial")}
                          />
                          <Field
                            label="Complete address"
                            className="col-span-12"
                            name="address"
                            value={form.address}
                            onChange={handleChange}
                            required
                          />
                          <Field
                            label="Date of birth"
                            type="date"
                            className="col-span-12 sm:col-span-4 lg:col-span-2"
                            name="birth_date"
                            value={form.birth_date}
                            onChange={handleChange}
                            required
                          />

                          <Field
                            label="LMP (Last Menstrual Period)"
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
                            inputMode="decimal"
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
                            value={calculatedBmi}
                            readOnly
                          />
                          <Field
                            label="Gravida"
                            className="col-span-4 sm:col-span-2 lg:col-span-1"
                            name="gravida"
                            value={form.gravida}
                            onChange={handleChange}
                            type="number"
                            min="0"
                            step="1"
                          />
                          <Field
                            label="Parity"
                            className="col-span-4 sm:col-span-2 lg:col-span-1"
                            name="parity"
                            value={form.parity}
                            onChange={handleChange}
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
                                name="systolic1"
                                value={form.systolic1}
                                onChange={handleChange}
                                type="number"
                                min="1"
                                step="1"
                              />
                              <span className="h-10 flex items-center text-lg font-semibold text-slate-600 select-none">
                                /
                              </span>
                              <Field
                                label="Diastolic"
                                placeholder="BP"
                                className="w-full min-w-0"
                                name="diastolic1"
                                value={form.diastolic1}
                                onChange={handleChange}
                                type="number"
                                min="1"
                                step="1"
                              />
                            </div>

                            <Field
                              label="Visit 2 (2nd tri)"
                              type="date"
                              className="col-span-6 lg:col-span-3"
                              name="visit_date2"
                              value={form.visit_date2}
                              onChange={handleChange}
                            />

                            <div className="col-span-6 lg:col-span-2 flex items-end gap-1">
                              <Field
                                label="Systolic"
                                placeholder="BP"
                                className="w-full min-w-0"
                                name="systolic2"
                                value={form.systolic2}
                                onChange={handleChange}
                                type="number"
                                min="1"
                                step="1"
                              />
                              <span className="h-10 flex items-center text-lg font-semibold text-slate-600 select-none">
                                /
                              </span>
                              <Field
                                label="Diastolic"
                                placeholder="BP"
                                className="w-full min-w-0"
                                name="diastolic2"
                                value={form.diastolic2}
                                onChange={handleChange}
                                type="number"
                                min="1"
                                step="1"
                              />
                            </div>

                            <Field
                              label="Visit 3 (2nd tri)"
                              type="date"
                              className="col-span-6 lg:col-span-3"
                              name="visit_date3"
                              value={form.visit_date3}
                              onChange={handleChange}
                            />
                            <div className="col-span-6 lg:col-span-2 flex items-end gap-1">
                              <Field
                                label="Systolic"
                                placeholder="BP"
                                className="w-full min-w-0"
                                name="systolic3"
                                value={form.systolic3}
                                onChange={handleChange}
                                type="number"
                                min="1"
                                step="1"
                              />
                              <span className="h-10 flex items-center text-lg font-semibold text-slate-600 select-none">
                                /
                              </span>
                              <Field
                                label="Diastolic"
                                placeholder="BP"
                                className="w-full min-w-0"
                                name="diastolic3"
                                value={form.diastolic3}
                                onChange={handleChange}
                                type="number"
                                min="1"
                                step="1"
                              />
                            </div>

                            <Field
                              label="Visit 4 (3rd tri)"
                              type="date"
                              className="col-span-6 lg:col-span-3"
                              name="visit_date4"
                              value={form.visit_date4}
                              onChange={handleChange}
                            />
                            <div className="col-span-6 lg:col-span-2 flex items-end gap-1">
                              <Field
                                label="Systolic"
                                placeholder="BP"
                                className="w-full min-w-0"
                                name="systolic4"
                                value={form.systolic4}
                                onChange={handleChange}
                                type="number"
                                min="1"
                                step="1"
                              />
                              <span className="h-10 flex items-center text-lg font-semibold text-slate-600 select-none">
                                /
                              </span>
                              <Field
                                label="Diastolic"
                                placeholder="BP"
                                className="w-full min-w-0"
                                name="diastolic4"
                                value={form.diastolic4}
                                onChange={handleChange}
                                type="number"
                                min="1"
                                step="1"
                              />
                            </div>

                            <Field
                              label="Visit 5 (3rd tri)"
                              type="date"
                              className="col-span-6 lg:col-span-3"
                              name="visit_date5"
                              value={form.visit_date5}
                              onChange={handleChange}
                            />
                            <div className="col-span-6 lg:col-span-2 flex items-end gap-1">
                              <Field
                                label="Systolic"
                                placeholder="BP"
                                className="w-full min-w-0"
                                name="systolic5"
                                value={form.systolic5}
                                onChange={handleChange}
                                type="number"
                                min="1"
                                step="1"
                              />
                              <span className="h-10 flex items-center text-lg font-semibold text-slate-600 select-none">
                                /
                              </span>
                              <Field
                                label="Diastolic"
                                placeholder="BP"
                                className="w-full min-w-0"
                                name="diastolic5"
                                value={form.diastolic5}
                                onChange={handleChange}
                                type="number"
                                min="1"
                                step="1"
                              />
                            </div>

                            <Field
                              label="Visit 6 (3rd tri)"
                              type="date"
                              className="col-span-6 lg:col-span-3"
                              name="visit_date6"
                              value={form.visit_date6}
                              onChange={handleChange}
                            />
                            <div className="col-span-6 lg:col-span-2 flex items-end gap-1">
                              <Field
                                label="Systolic"
                                placeholder="BP"
                                className="w-full min-w-0"
                                name="systolic6"
                                value={form.systolic6}
                                onChange={handleChange}
                                type="number"
                                min="1"
                                step="1"
                              />
                              <span className="h-10 flex items-center text-lg font-semibold text-slate-600 select-none">
                                /
                              </span>
                              <Field
                                label="Diastolic"
                                placeholder="BP"
                                className="w-full min-w-0"
                                name="diastolic6"
                                value={form.diastolic6}
                                onChange={handleChange}
                                type="number"
                                min="1"
                                step="1"
                              />
                            </div>

                            <Field
                              label="Visit 7 (3rd tri)"
                              type="date"
                              className="col-span-6 lg:col-span-3"
                              name="visit_date7"
                              value={form.visit_date7}
                              onChange={handleChange}
                            />
                            <div className="col-span-6 lg:col-span-2 flex items-end gap-1">
                              <Field
                                label="Systolic"
                                placeholder="BP"
                                className="w-full min-w-0"
                                name="systolic7"
                                value={form.systolic7}
                                onChange={handleChange}
                                type="number"
                                min="1"
                                step="1"
                              />
                              <span className="h-10 flex items-center text-lg font-semibold text-slate-600 select-none">
                                /
                              </span>
                              <Field
                                label="Diastolic"
                                placeholder="BP"
                                className="w-full min-w-0"
                                name="diastolic7"
                                value={form.diastolic7}
                                onChange={handleChange}
                                type="number"
                                min="1"
                                step="1"
                              />
                            </div>

                            <Field
                              label="Visit 8 (3rd tri)"
                              type="date"
                              className="col-span-6 lg:col-span-3"
                              name="visit_date8"
                              value={form.visit_date8}
                              onChange={handleChange}
                            />
                            <div className="col-span-6 lg:col-span-2 flex items-end gap-1">
                              <Field
                                label="Systolic"
                                placeholder="BP"
                                className="w-full min-w-0"
                                name="systolic8"
                                value={form.systolic8}
                                onChange={handleChange}
                                type="number"
                                min="1"
                                step="1"
                              />
                              <span className="h-10 flex items-center text-lg font-semibold text-slate-600 select-none">
                                /
                              </span>
                              <Field
                                label="Diastolic"
                                placeholder="BP"
                                className="w-full min-w-0"
                                name="diastolic8"
                                value={form.diastolic8}
                                onChange={handleChange}
                                type="number"
                                min="1"
                                step="1"
                              />
                            </div>
                          </div>
                          <div className="bg-[#f2f3fa] rounded-md py-2 px-3 text-xs font-medium uppercase space-y-2">
                            <div className="grid grid-cols-12 md:grid-cols-12 gap-4 divide-x divide-gray-300">
                              <RadioField accent="pink"
                                label="COMPLETED 8ANC?"
                                name="ANC"
                                value={form.ANC}
                                className="col-span-6 lg:col-span-5"
                                onChange={(e) =>
                                  setForm({ ...form, ANC: e.target.value })
                                }
                                options={[
                                  { value: "yes", label: "yes" },
                                  { value: "no", label: "No" },
                                ]}
                              />
                              <RadioField accent="pink"
                                label="with elevated BP?"
                                name="elevatedbp"
                                value={form.elevatedbp}
                                className="col-span-6 lg:col-span-5"
                                onChange={(e) =>
                                  setForm({
                                    ...form,
                                    elevatedbp: e.target.value,
                                  })
                                }
                                options={[
                                  { value: "yes", label: "yes" },
                                  { value: "no", label: "No" },
                                ]}
                              />

                              <RadioField accent="pink"
                                label="High BP & Referred?"
                                name="HBPsigns"
                                value={form.HBPsigns}
                                className="col-span-6 lg:col-span-5"
                                onChange={(e) =>
                                  setForm({
                                    ...form,
                                    HBPsigns: e.target.value,
                                    HBPdate:
                                      e.target.value === "yes" ? form.HBPdate : "",
                                  })
                                }
                                options={[
                                  { value: "yes", label: "yes" },
                                  { value: "no", label: "No" },
                                ]}
                              />
                              <Field
                                label="Date referred"
                                type="date"
                                className={`grid grid-rows-[1fr_auto] grid-cols-1 col-span-6 lg:col-span-3 text-base transition-opacity ${form.HBPsigns !== "yes" ? "pointer-events-none select-none opacity-65" : ""}`}
                                name="HBPdate"
                                value={form.HBPdate}
                                disabled={form.HBPsigns !== "yes"}
                                onChange={handleChange}
                              />
                              <RadioField accent="pink"
                                label="WITH DANGER SIGNS?"
                                name="Dangersigns"
                                value={form.Dangersigns}
                                className="col-span-6 lg:col-span-5"
                                onChange={(e) =>
                                  setForm({
                                    ...form,
                                    Dangersigns: e.target.value,
                                    Dangersigns1:
                                      e.target.value === "yes"
                                        ? form.Dangersigns1
                                        : "",
                                  })
                                }
                                options={[
                                  { value: "yes", label: "yes" },
                                  { value: "no", label: "No" },
                                ]}
                              />
                              <SelectField
                                label="Specify danger sign"
                                name="Dangersigns1"
                                className={`col-span-6 lg:col-span-3 transition-opacity text-base ${
                                  form.Dangersigns !== "yes"
                                    ? "opacity-50 pointer-events-none select-none"
                                    : ""
                                }`}
                                value={form.Dangersigns1}
                                disabled={form.Dangersigns !== "yes"}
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
                              <RadioField accent="pink"
                                label="Residency Status"
                                name="Residency"
                                value={form.Residency}
                                className="col-span-12 lg:col-span-5"
                                onChange={(e) =>
                                  setForm({
                                    ...form,
                                    Residency: e.target.value,
                                    Residencydate:
                                      e.target.value === "Trans-In" ||
                                      e.target.value === "Trans-Out"
                                        ? form.Residencydate
                                        : "",
                                  })
                                }
                                options={[
                                  {
                                    value: "Resident",
                                    label: "Resident",
                                  },
                                  {
                                    value: "Trans-In",
                                    label: "Trans-In",
                                  },
                                  {
                                    value: "Trans-Out",
                                    label: "Trans-Out",
                                  },
                                ]}
                              />
                              <Field
                                label="Date"
                                type="date"
                                className={`col-span-12 lg:col-span-3 text-base transition-opacity ${form.Residency !== "Trans-In" && form.Residency !== "Trans-Out" ? "pointer-events-none select-none opacity-65" : ""}`}
                                name="Residencydate"
                                value={form.Residencydate}
                                disabled={form.Residency !== "Trans-In" && form.Residency !== "Trans-Out"}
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
                                value={calculatedBmi}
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
                                  type="date"
                                  className="col-span-6 lg:col-span-2 text-base"
                                  name="td1"
                                  value={form.td1}
                                  onChange={handleChange}
                                />
                                <Field
                                  label="TD 2"
                                  type="date"
                                  className="col-span-6 lg:col-span-2 text-base"
                                  name="td2"
                                  value={form.td2}
                                  onChange={handleChange}
                                />
                                <Field
                                  label="TD 3"
                                  type="date"
                                  className="col-span-6 lg:col-span-2 text-base"
                                  name="td3"
                                  value={form.td3}
                                  onChange={handleChange}
                                />
                                <Field
                                  label="TD 4"
                                  type="date"
                                  className="col-span-6 lg:col-span-2 text-base"
                                  name="td4"
                                  value={form.td4}
                                  onChange={handleChange}
                                />
                                <Field
                                  label="TD 5"
                                  type="date"
                                  className="col-span-6 lg:col-span-2 text-base"
                                  name="td5"
                                  value={form.td5}
                                  onChange={handleChange}
                                />
                              </div>
                              <Field
                                label="REMARKS/ACTION TAKEN"
                                className="col-span-12"
                                name="prenatal_remarks"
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
                                name="deworm"
                                value={form.deworm}
                                className="col-span-12 lg:col-span-5"
                                onChange={(e) =>
                                  setForm({
                                    ...form,
                                    deworm: e.target.value,
                                    dategiven:
                                      e.target.value === "yes" ? form.dategiven : "",
                                  })
                                }
                                options={[
                                  { value: "yes", label: "yes" },
                                  { value: "no", label: "No" },
                                ]}
                              />
                              <Field
                                label="Date Given"
                                type="date"
                                className={`col-span-12 lg:col-span-3 text-base transition-opacity ${form.deworm !== "yes" ? "pointer-events-none select-none opacity-65" : ""}`}
                                name="dategiven"
                                value={form.dategiven}
                                disabled={form.deworm !== "yes"}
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
                                    name="ifa_tabs1"
                                    value={form.ifa_tabs1}
                                    onChange={handleChange}
                                    type="number"
                                    min="1"
                                    step="1"
                                  />
                                  <Field
                                    label="Visit 1 (1st tri)"
                                    type="date"
                                    className="col-span-8 lg:col-span-3 text-base" 
                                    name="ifa1"
                                    value={form.ifa1}
                                    onChange={handleChange}
                                  />
                                  <Field
                                    label="tabs"
                                    placeholder="No."
                                    className="col-span-4 lg:col-span-1 text-base"
                                    name="ifa_tabs2"
                                    value={form.ifa_tabs2}
                                    onChange={handleChange}
                                    type="number"
                                    min="1"
                                    step="1"
                                  />
                                  <Field
                                    label="Visit 2 (2nd tri)"
                                    type="date"
                                    className="col-span-8 lg:col-span-3 text-base"
                                    name="ifa2"
                                    value={form.ifa2}
                                    onChange={handleChange}
                                  />
                                  <Field
                                    label="tabs"
                                    placeholder="No."
                                    className="col-span-4 lg:col-span-1 text-base"
                                    name="ifa_tabs3"
                                    value={form.ifa_tabs3}
                                    onChange={handleChange}
                                    type="number"
                                    min="1"
                                    step="1"
                                  />
                                  <Field
                                    label="Visit 3 (2rd tri)"
                                    type="date"
                                    className="col-span-8 lg:col-span-3 text-base"
                                    name="ifa3"
                                    value={form.ifa3}
                                    onChange={handleChange}
                                  />
                                  <Field
                                    label="tabs"
                                    placeholder="No."
                                    className="col-span-4 lg:col-span-1 text-base"
                                    name="ifa_tabs4"
                                    value={form.ifa_tabs4}
                                    onChange={handleChange}
                                    type="number"
                                    min="1"
                                    step="1"
                                  />
                                  <Field
                                    label="Visit 4 (3rd tri)"
                                    type="date"
                                    className="col-span-8 lg:col-span-3 text-base" 
                                    name="ifa4"
                                    value={form.ifa4}
                                    onChange={handleChange}
                                  />
                                  <Field
                                    label="tabs"
                                    placeholder="No."
                                    className="col-span-4 lg:col-span-1 text-base" 
                                    name="ifa_tabs5"
                                    value={form.ifa_tabs5}
                                    onChange={handleChange}
                                    type="number"
                                    min="1"
                                    step="1"
                                  />
                                  <Field
                                    label="Visit 5 (3rd tri)"
                                    type="date"
                                    className="col-span-8 lg:col-span-3 text-base"
                                    name="ifa5"
                                    value={form.ifa5}
                                    onChange={handleChange}
                                  />
                                  <Field
                                    label="tabs"
                                    placeholder="No."
                                    className="col-span-4 lg:col-span-1 text-base"
                                    name="ifa_tabs6"
                                    value={form.ifa_tabs6}
                                    onChange={handleChange}
                                    type="number"
                                    min="1"
                                    step="1"
                                  />
                                  <Field
                                    label="Visit 6 (3rd tri)"
                                    type="date"
                                    className="col-span-8 lg:col-span-3 text-base"
                                    name="ifa6"
                                    value={form.ifa6}
                                    onChange={handleChange}
                                  />
                                  <RadioField accent="pink"
                                    label="ifa completed?"
                                    name="ifacomplete"
                                    value={form.ifacomplete}
                                    className="col-span-12 lg:col-span-5"
                                    onChange={(e) => {
                                      const val = e.target.value;
                                      setForm({
                                        ...form,
                                        ifacomplete: val,
                                        datecompleted:
                                          val === "yes"
                                            ? form.datecompleted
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
                                    type="date"
                                    className="col-span-12 lg:col-span-3 text-base"
                                    name="datecompleted"
                                    value={form.datecompleted}
                                    disabled={form.ifacomplete !== "yes"}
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
                                    name="mm_tabs1"
                                    value={form.mm_tabs1}
                                    onChange={handleChange}
                                    type="number"
                                    min="1"
                                    step="1"
                                  />
                                  <Field
                                    label="Visit 1 (1st tri)"
                                    type="date"
                                    className="col-span-8 lg:col-span-3 text-base"
                                    name="micronut1"
                                    value={form.micronut1}
                                    onChange={handleChange}
                                  />

                                  <Field
                                    label="tabs"
                                    placeholder="No."
                                    className="col-span-4 lg:col-span-1 text-base"
                                    name="mm_tabs2"
                                    value={form.mm_tabs2}
                                    onChange={handleChange}
                                    type="number"
                                    min="1"
                                    step="1"
                                  />
                                  <Field
                                    label="Visit 2 (2nd tri)"
                                    type="date"
                                    className="col-span-8 lg:col-span-3 text-base"
                                    name="micronut2"
                                    value={form.micronut2}
                                    onChange={handleChange}
                                  />

                                  <Field
                                    label="tabs"
                                    placeholder="No."
                                    className="col-span-4 lg:col-span-1 text-base"
                                    name="mm_tabs3"
                                    value={form.mm_tabs3}
                                    onChange={handleChange}
                                    type="number"
                                    min="1"
                                    step="1"
                                  />
                                  <Field
                                    label="Visit 3 (2nd tri)"
                                    type="date"
                                    className="col-span-8 lg:col-span-3 text-base"
                                    name="micronut3"
                                    value={form.micronut3}
                                    onChange={handleChange}
                                  />

                                  <Field
                                    label="tabs"
                                    placeholder="No."
                                    className="col-span-4 lg:col-span-1 text-base"
                                    name="mm_tabs4"
                                    value={form.mm_tabs4}
                                    onChange={handleChange}
                                    type="number"
                                    min="1"
                                    step="1"
                                  />
                                  <Field
                                    label="Visit 4 (3rd tri)"
                                    type="date"
                                    className="col-span-8 lg:col-span-3 text-base"
                                    name="micronut4"
                                    value={form.micronut4}
                                    onChange={handleChange}
                                  />

                                  <Field
                                    label="tabs"
                                    placeholder="No."
                                    className="col-span-4 lg:col-span-1 text-base"
                                    name="mm_tabs5"
                                    value={form.mm_tabs5}
                                    onChange={handleChange}
                                    type="number"
                                    min="1"
                                    step="1"
                                  />
                                  <Field
                                    label="Visit 5 (3rd tri)"
                                    type="date"
                                    className="col-span-8 lg:col-span-3 text-base"
                                    name="micronut5"
                                    value={form.micronut5}
                                    onChange={handleChange}
                                  />

                                  <Field
                                    label="tabs"
                                    placeholder="No."
                                    className="col-span-4 lg:col-span-1 text-base"
                                    name="mm_tabs6"
                                    value={form.mm_tabs6}
                                    onChange={handleChange}
                                    type="number"
                                    min="1"
                                    step="1"
                                  />
                                  <Field
                                    label="Visit 6 (3rd tri)"
                                    type="date"
                                    className="col-span-8 lg:col-span-3 text-base"
                                    name="micronut6"
                                    value={form.micronut6}
                                    onChange={handleChange}
                                  />

                                  <RadioField accent="pink"
                                    label="MM completed?"
                                    name="Micronutcomplete"
                                    value={form.Micronutcomplete}
                                    className="col-span-12 lg:col-span-5"
                                    onChange={(e) => {
                                      const val = e.target.value;
                                      setForm({
                                        ...form,
                                        Micronutcomplete: val,
                                        datecompleted1:
                                          val === "yes"
                                            ? form.datecompleted1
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
                                    type="date"
                                    className="col-span-12 lg:col-span-3 text-base"
                                    name="datecompleted1"
                                    value={form.datecompleted1}
                                    disabled={form.Micronutcomplete !== "yes"}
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
                                name="calcium_tabs1"
                                value={form.calcium_tabs1}
                                onChange={handleChange}
                                type="number"
                                min="1"
                                step="1"
                              />
                              <Field
                                label="Visit 2 (2nd tri)"
                                type="date"
                                className="col-span-8 lg:col-span-3 text-base"
                                name="calcium1"
                                value={form.calcium1}
                                onChange={handleChange}
                              />

                              <Field
                                label="tabs"
                                placeholder="No."
                                className="col-span-4 lg:col-span-1 text-base" 
                                name="calcium_tabs2"
                                value={form.calcium_tabs2}
                                onChange={handleChange}
                                type="number"
                                min="1"
                                step="1"
                              />
                              <Field
                                label="Visit 3 (2nd tri)"
                                type="date"
                                className="col-span-8 lg:col-span-3 text-base"
                                name="calcium2"
                                value={form.calcium2}
                                onChange={handleChange}
                              />

                              <Field
                                label="tabs"
                                placeholder="No."
                                className="col-span-4 lg:col-span-1 text-base"
                                name="calcium_tabs3"
                                value={form.calcium_tabs3}
                                onChange={handleChange}
                                type="number"
                                min="1"
                                step="1"
                              />
                              <Field
                                label="Visit 4 (3rd tri)"
                                type="date"
                                className="col-span-8 lg:col-span-3 text-base"
                                name="calcium3"
                                value={form.calcium3}
                                onChange={handleChange}
                              />

                              <RadioField accent="pink"
                                label="CC Completed?"
                                name="Calciumcomplete"
                                value={form.Calciumcomplete}
                                className="col-span-6 lg:col-span-5"
                                onChange={(e) => {
                                  const val = e.target.value;
                                  setForm({
                                    ...form,
                                    Calciumcomplete: val,
                                    datecompleted2:
                                      val === "yes" ? form.datecompleted2 : "",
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
                                className="col-span-12 lg:col-span-3 text-base"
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
                              <div className="grid grid-cols-12 items-end gap-2 bg-[#f2f3fa] rounded-md py-2 px-1 text-nowrap uppercase">
                                <div className="col-span-12">
                                  <h2 className="text-base font-medium">
                                    cbc / hgb & hct
                                  </h2>
                                </div>
                                <Field
                                  label="Date screened"
                                  type="date"
                                  className="col-span-12 lg:col-span-3 text-base"
                                  name="cbcdate"
                                  value={form.cbcdate}
                                  onChange={handleChange}
                                />
                                <RadioField accent="pink"
                                  label="Result"
                                  name="cbcchoice"
                                  value={form.cbcchoice}
                                  className="col-span-12 lg:col-span-5 "
                                  onChange={(e) =>
                                    setForm({
                                      ...form,
                                      cbcchoice: e.target.value,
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
                                  type="date"
                                  className="col-span-12 lg:col-span-3 text-base"
                                  name="gestationaldate"
                                  value={form.gestationaldate}
                                  onChange={handleChange}
                                />
                                <RadioField accent="pink"
                                  label="Result"
                                  name="gestationalchoice"
                                  value={form.gestationalchoice}
                                  className="col-span-12 lg:col-span-5"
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
                              <div className="grid grid-cols-12 items-end gap-2 bg-[#f2f3fa] rounded-md py-2 px-1 text-nowrap uppercase">
                                <div className="col-span-12">
                                  <h1 className="text-base font-medium">
                                    hepatitis b
                                  </h1>
                                </div>
                                <Field
                                  label="Date screened"
                                  type="date"
                                  className="col-span-12 lg:col-span-3 text-base"
                                  name="hepatitisdate"
                                  value={form.hepatitisdate}
                                  onChange={handleChange}
                                />
                                <RadioField accent="pink"
                                  label="Result"
                                  name="hepatitischoice"
                                  value={form.hepatitischoice}
                                  className="col-span-12 lg:col-span-5"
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
                              <div className="grid grid-cols-12 items-end gap-2 bg-[#f2f3fa] rounded-md py-2 px-1 text-nowrap uppercase">
                                <div className="col-span-12">
                                  <h1 className="text-base font-medium">hiv</h1>
                                </div>
                                <Field
                                  label="Date screened"
                                  type="date"
                                  className="col-span-12 lg:col-span-3 text-base"
                                  name="hivdate"
                                  value={form.hivdate}
                                  onChange={handleChange}
                                />
                                <RadioField accent="pink"
                                  label="Result"
                                  name="hivchoice"
                                  value={form.hivchoice}
                                  className="col-span-12 lg:col-span-5"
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
                              <div className="grid grid-cols-12 items-end gap-2 bg-[#f2f3fa] rounded-md py-2 px-1 text-nowrap uppercase">
                                <div className="col-span-12">
                                  <h1 className="text-base font-medium">
                                    syphilis
                                  </h1>
                                </div>

                                <Field
                                  label="Date screened"
                                  type="date"
                                  className="col-span-12 lg:col-span-3 text-base"
                                  name="syphilisdate"
                                  value={form.syphilisdate}
                                  onChange={handleChange}
                                />

                                <RadioField accent="pink"
                                  label="Result"
                                  name="syphilischoice"
                                  value={form.syphilischoice}
                                  className="col-span-12 lg:col-span-8"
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
                                  className="col-span-12 lg:col-span-3 text-base py-2"
                                  name="confirmatory_date"
                                  value={form.confirmatory_date}
                                  onChange={handleChange}
                                />

                                <RadioField accent="pink"
                                  label="Result"
                                  name="confirmatorychoice"
                                  value={form.confirmatorychoice}
                                  className="col-span-12 lg:col-span-8 lg:py-2"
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
                                
                                <RadioField accent="pink"
                                  label="Given at least 1 dose of benzathine penicillin 2.4 mU at least 30 days prior to delivery"
                                  name="treatment"
                                  value={form.treatment}
                                  className="col-span-12 lg:col-span-12 text-wrap"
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
                                <Field
                                  label="REMARKS/ACTION TAKEN"
                                  className="col-span-12 py-2"
                                  name="delivery_remarks"
                                  value={form.delivery_remarks}
                                  onChange={handleChange}
                                />
                                <div className= "col-span-6 "/>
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
                                name="delOutcome"
                                value={form.delOutcome}
                                className="col-span-12 lg:col-span-5"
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
                              <RadioField accent="pink"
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
                                className="col-span-12 sm:col-span-6 lg:col-span-3 text-base"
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

                              <SelectField
                                label="Sex"
                                className="col-span-6 sm:col-span-2 lg:col-span-1"
                                name="gender"
                                value={form.gender}
                                onChange={handleChange}
                                options={[
                                  { value: "Male", label: "Male " },
                                  { value: "Female", label: "Female" },
                                ]}
                              />

                              <Field
                                label="Weight"
                                placeholder="g"
                                type="number"
                                className="col-span-6 sm:col-span-5 lg:col-span-2"
                                name="birthweight"
                                value={form.birthweight}
                                onChange={handleChange}
                              />

                              <Field
                                label="Birth Weight"
                                className="col-span-12 sm:col-span-5 lg:col-span-2"
                                name="weight_class"
                                disabled
                                value={calculatedBirthWeight}
                                readOnly
                              />

                              <SelectField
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
                                  form.pDelivery === "Non-health Facility"
                                    ? "Non-health Facility Type"
                                    : "Facility Type"
                                }
                                className={`col-span-12 sm:col-span-6 lg:col-span-3 transition-opacity ${
                                  !form.pDelivery
                                    ? "pointer-events-none select-none opacity-65"
                                    : ""
                                }`}
                                name="pDeliveryType"
                                value={form.pDeliveryType}
                                disabled={!form.pDelivery}
                                onChange={handleChange}
                                options={
                                  form.pDelivery === "Non-health Facility"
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
                                name="birthAttendant"
                                value={form.birthAttendant}
                                onChange={(e) =>
                                  setForm({
                                    ...form,
                                    birthAttendant: e.target.value,
                                    Otherfield:
                                      e.target.value === "Others"
                                        ? form.Otherfield
                                        : "",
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
                              name="delivery_remarks"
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
                              type="date"
                              className="col-span-6 lg:col-span-3 text-base"
                              name="postvisit_date1"
                              value={form.postvisit_date1}
                              onChange={handleChange}
                            />
                            <div className="col-span-6 lg:col-span-2 flex items-end gap-1">
                              <Field
                                label="Systolic"
                                placeholder="BP"
                                className="w-full min-w-0"
                                name="post_systolic1"
                                value={form.post_systolic1}
                                onChange={handleChange}
                                type="number"
                                min="1"
                                step="1"
                              />
                              <span className="h-10 flex items-center text-lg font-semibold text-slate-600 select-none">
                                /
                              </span>
                              <Field
                                label="Diastolic"
                                placeholder="BP"
                                className="w-full min-w-0"
                                name="post_diastolic1"
                                value={form.post_diastolic1}
                                onChange={handleChange}
                                type="number"
                                min="1"
                                step="1"
                              />
                            </div>

                            <Field
                              label="Visit 2 (on day 3)"
                              type="date"
                              className="col-span-6 lg:col-span-3 text-base"
                              name="postvisit_date2"
                              value={form.postvisit_date2}
                              onChange={handleChange}
                            />

                            <div className="col-span-6 lg:col-span-2 flex items-end gap-1">
                              <Field
                                label="Systolic"
                                placeholder="BP"
                                className="w-full min-w-0"
                                name="post_systolic2"
                                value={form.post_systolic2}
                                onChange={handleChange}
                                type="number"
                                min="1"
                                step="1"
                              />
                              <span className="h-10 flex items-center text-lg font-semibold text-slate-600 select-none">
                                /
                              </span>
                              <Field
                                label="Diastolic"
                                placeholder="BP"
                                className="w-full min-w-0"
                                name="post_diastolic2"
                                value={form.post_diastolic2}
                                onChange={handleChange}
                                type="number"
                                min="1"
                                step="1"
                              />
                            </div>

                            <Field
                              label="Visit 3 (b/w 7-14 days)"
                              type="date"
                              className="col-span-6 lg:col-span-3 text-base"
                              name="postvisit_date3"
                              value={form.postvisit_date3}
                              onChange={handleChange}
                            />
                            <div className="col-span-6 lg:col-span-2 flex items-end gap-1">
                              <Field
                                label="Systolic"
                                placeholder="BP"
                                className="w-full min-w-0"
                                name="post_systolic3"
                                value={form.post_systolic3}
                                onChange={handleChange}
                                type="number"
                                min="1"
                                step="1"
                              />
                              <span className="h-10 flex items-center text-lg font-semibold text-slate-600 select-none">
                                /
                              </span>
                              <Field
                                label="Diastolic"
                                placeholder="BP"
                                className="w-full min-w-0"
                                name="post_diastolic3"
                                value={form.post_diastolic3}
                                onChange={handleChange}
                                type="number"
                                min="1"
                                step="1"
                              />
                            </div>

                            <Field
                              label="Visit 4 (6 weeks after birth)"
                              type="date"
                              className="col-span-6 lg:col-span-3 text-base"
                              name="postvisit_date4"
                              value={form.postvisit_date4}
                              onChange={handleChange}
                            />
                            <div className="col-span-6 lg:col-span-2 flex items-end gap-1">
                              <Field
                                label="Systolic"
                                placeholder="BP"
                                className="w-full min-w-0"
                                name="post_systolic4"
                                value={form.post_systolic4}
                                onChange={handleChange}
                                type="number"
                                min="1"
                                step="1"
                              />
                              <span className="h-10 flex items-center text-lg font-semibold text-slate-600 select-none">
                                /
                              </span>
                              <Field
                                label="Diastolic"
                                placeholder="BP"
                                className="w-full min-w-0"
                                name="post_diastolic4"
                                value={form.post_diastolic4}
                                onChange={handleChange}
                                type="number"
                                min="1"
                                step="1"
                              />
                            </div>
                          </div>
                          <div className="bg-[#f2f3fa] rounded-md py-2 px-3 text-xs font-medium uppercase space-y-2">
                            <div className="grid grid-cols-12 md:grid-cols-12 gap-4 divide-x divide-gray-300">
                              <RadioField accent="pink"
                                label="COMPLETED 8ANC?"
                                name="postANC"
                                value={form.postANC}
                                className="col-span-6 lg:col-span-5"
                                onChange={(e) =>
                                  setForm({ ...form, postANC: e.target.value })
                                }
                                options={[
                                  { value: "yes", label: "yes" },
                                  { value: "no", label: "No" },
                                ]}
                              />
                              <RadioField accent="pink"
                                label="with elevated BP?"
                                name="postelevatedbp"
                                value={form.postelevatedbp}
                                className="col-span-6 lg:col-span-5"
                                onChange={(e) =>
                                  setForm({
                                    ...form,
                                    postelevatedbp: e.target.value,
                                  })
                                }
                                options={[
                                  { value: "yes", label: "yes" },
                                  { value: "no", label: "No" },
                                ]}
                              />
                              <RadioField accent="pink"
                                label="HIGH BP & REFERRED?"
                                name="postHBPsigns"
                                value={form.postHBPsigns}
                                className="col-span-6 lg:col-span-5"
                                onChange={(e) => {
                                  setForm({
                                    ...form,
                                    postHBPsigns: e.target.value,
                    postHBPdate:
                      e.target.value === "yes" ? form.postHBPdate : "",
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
                                className={`grid grid-rows-[1fr_auto] grid-cols-1 col-span-6 lg:col-span-3 text-base transition-opacity ${form.postHBPsigns !== "yes" ? "pointer-events-none select-none opacity-65" : ""}`}
                                name="postHBPdate"
                                value={form.postHBPdate}
                                disabled={form.postHBPsigns !== "yes"}
                                onChange={handleChange}
                              />
                              <RadioField accent="pink"
                                label="WITH DANGER SIGNS?"
                                name="postDangersigns"
                                value={form.postDangersigns}
                                className="col-span-6 lg:col-span-5"
                                onChange={(e) =>
                                  setForm({
                                    ...form,
                                    postDangersigns: e.target.value,
                                    postDangersigns1:
                                      e.target.value === "yes"
                                        ? form.postDangersigns1
                                        : "",
                                  })
                                }
                                options={[
                                  { value: "yes", label: "yes" },
                                  { value: "no", label: "No" },
                                ]}
                              />
                              <SelectField
                                label="Specify Danger Signs"
                                name="postDangersigns1"
                                value={form.postDangersigns1}
                                className={`col-span-6 lg:col-span-3 transition-opacity text-base ${
                                  form.postDangersigns !== "yes"
                                    ? "opacity-50 pointer-events-none select-none"
                                    : ""
                                }`}
                                disabled={form.postDangersigns !== "yes"}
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
                              <RadioField accent="pink"
                                label="Residency Status"
                                name="postResidency"
                                value={form.postResidency}
                                className="col-span-12 lg:col-span-5"
                                onChange={(e) =>
                                  setForm({
                                    ...form,
                                    postResidency: e.target.value,
                                    postResidencydate:
                                      e.target.value === "Trans-In" ||
                                      e.target.value === "Trans-Out"
                                        ? form.postResidencydate
                                        : "",
                                  })
                                }
                                options={[
                                  {
                                    value: "Resident",
                                    label: "Resident",
                                  },
                                  {
                                    value: "Trans-In",
                                    label: "Trans-In",
                                  },
                                  {
                                    value: "Trans-Out",
                                    label: "Trans-Out",
                                  },
                                ]}
                              />
                              <Field
                                label="Date"
                                type="date"
                                className={`col-span-12 lg:col-span-3 text-base transition-opacity ${form.postResidency !== "Trans-In" && form.postResidency !== "Trans-Out" ? "pointer-events-none select-none opacity-65" : ""}`}
                                name="postResidencydate"
                                value={form.postResidencydate}
                                disabled={form.postResidency !== "Trans-In" && form.postResidency !== "Trans-Out"}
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
                                name="post_ifa_tabs1"
                                value={form.post_ifa_tabs1}
                                onChange={handleChange}
                                type="number"
                                min="1"
                                step="1"
                              />
                              <Field
                                label="Visit 1"
                                type="date"
                                className="col-span-8 lg:col-span-3 text-base"
                                name="postifa1"
                                value={form.postifa1}
                                onChange={handleChange}
                              />
                              <Field
                                label="tabs"
                                placeholder="No."
                                className="col-span-3 lg:col-span-1 text-base"
                                name="post_ifa_tabs2"
                                value={form.post_ifa_tabs2}
                                onChange={handleChange}
                                type="number"
                                min="1"
                                step="1"
                              />
                              <Field
                                label="Visit 2"
                                type="date"
                                className="col-span-8 lg:col-span-3 text-base"
                                name="postifa2"
                                value={form.postifa2}
                                onChange={handleChange}
                              />
                              <Field
                                label="tabs"
                                placeholder="No."
                                className="col-span-3 lg:col-span-1 text-base"
                                name="post_ifa_tabs3"
                                value={form.post_ifa_tabs3}
                                onChange={handleChange}
                                type="number"
                                min="1"
                                step="1"
                              />
                              <Field
                                label="Visit 3"
                                type="date"
                                className="col-span-8 lg:col-span-3 text-base"
                                name="postifa3"
                                value={form.postifa3}
                                onChange={handleChange}
                              />
                              <RadioField accent="pink"
                                label="ifa completed?"
                                name="postifacomplete"
                                value={form.postifacomplete}
                                className="col-span-12 lg:col-span-5"
                                onChange={(e) => {
                                  const val = e.target.value;
                                  setForm({
                                    ...form,
                                    postifacomplete: val,
                                    postdatecompleted:
                                      val === "yes"
                                        ? form.postdatecompleted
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
                                type="date"
                                className="col-span-12 lg:col-span-3 text-base"
                                name="postdatecompleted"
                                value={form.postdatecompleted}
                                disabled={form.postifacomplete !== "yes"}
                                onChange={handleChange}
                              />
                              <RadioField accent="pink"
                                label="Completed 200,000 I.U of Vitamin A Supplementation?"
                                name="vitAcomplete"
                                value={form.vitAcomplete}
                                className="col-span-12 lg:col-span-5"
                                onChange={(e) => {
                                  const val = e.target.value;
                                  setForm({
                                    ...form,
                                    vitAcomplete: val,
                                    vitAdatecompleted:
                                      val === "yes"
                                        ? form.vitAdatecompleted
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
                                type="date"
                                className="col-span-12 lg:col-span-3 text-base"
                                name="vitAdatecompleted"
                                value={form.vitAdatecompleted}
                                disabled={form.vitAcomplete !== "yes"}
                                onChange={handleChange}
                              />
                            </div>
                            <Field
                              label="REMARKS/ACTION TAKEN"
                              className="col-span-12"
                              name="postpartum_remarks"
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

        <footer className="flex items-center justify-between border-t border-[#e2ded2] px-6 py-4">
          <button
            className="rounded-lg border px-4 py-2 text-sm font-medium bg-pink-500 text-white hover:bg-pink-700"
            onClick={() => {
              setForm({ ...EMPTY_FIELDS });
              setTouched({});
              setNotices({});
              setSaveErrors([]);
              setSaveMessage("");
            }}
          >
            Clear form
          </button>
          <div className="flex gap-3">
            <button
              type="button"
              onClick={handleSaveEntry}
              disabled={isSaving}
              className="rounded-lg bg-pink-500 px-4 py-2 text-sm font-medium text-white hover:bg-pink-700 disabled:cursor-not-allowed disabled:opacity-60"
            >
              {isSaving ? "Saving..." : "Save entry"}
            </button>
          </div>
        </footer>
      </div>
    </div>
  );
}
