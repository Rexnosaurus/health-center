import DataFieldView from "@/components/shared/DataFieldView";
import { createClient } from "@/lib/supabase/server";
import DatabaseInterface from "@/lib/utils/db/DatabaseInterface";
import SupabaseDB from "@/lib/utils/db/SupabaseDB";
import { error } from "console";
import BackButton from "@/components/layout/Back";
import LineSeparator from "@/components/layout/LineSeparator"
import Tabs from "@/components/shared/Tabs";

export const instant = false // no clue what this does but next.js docs said so.

/*
    REUSABLE STYLES HERE
*/

// const DEBUG_MODE = true;

const BOX_SHADOW = "shadow-[0_0_0.5rem_1px_rgba(0,0,0,0.1)]";
const BORDERS = "border rounded-xl";
const SECTION_HEADER_STYLE = "text-2xl font-medium text-slate-800 tracking-tight leading-relaxed select-none";
const SECTION_STYLES = `flex flex-col w-full h-full bg-white ${BOX_SHADOW} ${BORDERS} px-6 py-4`;
const FIELD_CONTAINER_STYLE = `flex flex-col gap-2`;

/*
    ASSESSMENT VALUE FORMATTERS
    Used by the "Assessment Results" section only.
    `fallback` is what shows when the value is missing: "N/A" for answers that
    only apply in some cases (e.g. medication when the patient has no condition),
    and "—" otherwise.
*/

const isBlank = (v: unknown): boolean =>
    v === null || v === undefined || (typeof v === "string" && v.trim() === "");

/** true/false/"yes"/"no" -> Yes/No */
function formatYesNo(v: unknown, fallback = "—"): string {
    if (isBlank(v)) return fallback;
    const s = String(v).trim().toLowerCase();
    if (["true", "t", "yes", "y", "1"].includes(s)) return "Yes";
    if (["false", "f", "no", "n", "0"].includes(s)) return "No";
    return String(v);
}

/** "3_or_more_per_week" -> "3 or more per week" */
function formatChoice(v: unknown, fallback = "—"): string {
    if (isBlank(v)) return fallback;
    const s = String(v).replace(/_/g, " ").trim();
    return s.charAt(0).toUpperCase() + s.slice(1);
}

/** Rounds to `digits` decimals; trailing zeros are dropped unless `pad` is true */
function formatNumber(v: unknown, digits = 1, pad = false, fallback = "—"): string {
    if (isBlank(v)) return fallback;
    const n = Number(v);
    if (Number.isNaN(n)) return String(v);
    return pad ? n.toFixed(digits) : String(parseFloat(n.toFixed(digits)));
}

export default async function PhilpenViewPage(
    { params }: { params: { philpenId: string } }
) {
    const supabase = await createClient();
    const db: DatabaseInterface = new SupabaseDB(supabase);
    const id = (await params).philpenId;

    const { data: assData, error: assError, count: assCount } = await (db as SupabaseDB).select(
        "risk_assessments",
        "*",
        [{
            target: "assessment_id",
            operator: "eq",
            value: id
        }],
        {
            count: "exact"
        }
    )

    if (assError) {
        console.error("Error fetching entry data:", assError);
    }

    if (assCount === 0 || assCount === null) {
        return (
            <div>
                <h1>Entry Not Found</h1>
                <p className="text-center">The requested entry could not be found.</p>
            </div>
        );
    }

    const { patient_id } = (assData as { [key: string]: any }[])[0];

    const { data: patData, error: patError } = await (db as SupabaseDB).rpc(
        "get_patient",
        {
            p_patient_id: patient_id
        }
    )

    if (patError) console.log(patError);

    const { data: labData, error: labError } = await (db as SupabaseDB).select(
        "lab_results",
        "*",
        [{
            target: "assessment_id",
            operator: "eq",
            value: id
        }]
    )

    const { data: bpData, error: bpError } = await (db as SupabaseDB).select(
        "bp_readings",
        "*",
        [{
            target: "assessment_id",
            operator: "eq",
            value: id
        }]
    )

    const mRiskData = (assData as { [key: string]: any }[])[0];
    const mPatData = (patData as { [key: string]: any }[])[0];
    const mLabData = (labData as { [key: string]: any }[]);
    const mBpData = (bpData as { [key: string]: any }[]);

    console.log(mBpData)

    const { data: assessorData, error: assessorError } = await (db as SupabaseDB).select(
        "users",
        "full_name",
        [{
            target: "id",
            operator: "eq",
            value: mRiskData.assessed_by
        }]
    )

    return (
        <div className="flex flex-col gap-4 max-w-full min-h-full h-full max-h-full md:h-full md:min-h-0 md:overflow-hidden px-8 md:px-12 py-4 bg-gray-100">
            <div className={`flex items-center justify-center bg-white px-3 py-2 ${BOX_SHADOW} ${BORDERS} border-slate-100 w-fit`}>
                <BackButton />
            </div>

            <main className="flex flex-col md:grid md:grid-cols-[minmax(0,1fr)_minmax(0,2fr)] gap-4 md:gap-8 w-full flex-1 min-h-0 md:grid-rows-[minmax(0,1fr)]">
                {/* LEFT */}
                <section className={`${SECTION_STYLES} md:overflow-y-auto md:overflow-x-hidden min-w-0`}>
                    <header>
                        <h1 className={`${SECTION_HEADER_STYLE}`}> Patient Information </h1>
                    </header>

                    <LineSeparator />

                    <div className={`${FIELD_CONTAINER_STYLE} min-w-0 break-words`}>
                        <DataFieldView label="Full Name" hint="first, middle, last" value={`${mPatData.first_name} ${mPatData.middle_name} ${mPatData.last_name}`} />
                        <DataFieldView label="Sex" value={`${mPatData.sex}`} />

                        {/* 
                            Not indenting this, and other similar divs is a
                            DELIBERATE and INTENTIONAL CHOICE.
                            This was done to reduce reading difficulty
                            during development.
                            
                            - Yuuna
                        */}
                        <div className="lg:grid lg:grid-cols-[minmax(0,auto)_minmax(0,auto)] gap-3 w-full items-end">
                            <DataFieldView label="Birth Date" hint="mm/dd/yyyy" hintCapitalized={false} value={`${new Date(mPatData.birth_date).toLocaleDateString("en-US", { day: '2-digit', month: '2-digit', year: 'numeric' })}`} />
                            <DataFieldView label="Age" value={`${Math.floor((new Date().getTime() - new Date(mPatData.birth_date).getTime()) / (1000 * 60 * 60 * 24 * 365.25))}`} units="Y/A" />
                        </div>

                        <DataFieldView label="Address" value={`${mPatData.address}`} />
                        <DataFieldView label="Contact" value={`${mPatData.contact_number}`} />
                        <DataFieldView label="Date Registered" value={`${new Date(mPatData.date_registered).toLocaleDateString()}`} />
                        <DataFieldView label="Registered By" value={`${(assessorData as [{ full_name: string }])[0].full_name}`} />
                    </div>

                </section>



                {/* RIGHT */}
                <section className={`${SECTION_STYLES} max-w-full md:min-h-0 md:overflow-hidden`}>
                    <header className="grid grid-cols-[1fr_auto] justify-center items-center">
                        <h1 className={`${SECTION_HEADER_STYLE}`}> Assessment Results </h1>
                    </header>

                    <Tabs
                        contentClassName={FIELD_CONTAINER_STYLE}
                        tabs={[
                            {
                                label: "Assessment",
                                id: "assessment",
                                content: (
                                    <>
                                        <div className="md:grid md:grid-cols-3 gap-3">
                                            <DataFieldView label="Weight" value={formatNumber(mRiskData.weight_kg)} units="kg" />
                                            <DataFieldView label="Height" value={formatNumber(mRiskData.height_cm)} units="cm" />
                                            <DataFieldView label="BMI" value={formatNumber(mRiskData.bmi, 1, true)} units="kg/m²" />
                                        </div>

                                        <div className="md:grid md:grid-cols-2 gap-3">
                                            <DataFieldView label="History of Heart Attack" value={formatYesNo(mRiskData.personal_hx_heart_attack_stroke)} />
                                            <DataFieldView label="History of Heart Attack in First Degree Relative" value={formatYesNo(mRiskData.family_hx_heart_attack_stroke)} />
                                            <DataFieldView label="Hypertension" value={formatYesNo(mRiskData.hypertension)} />
                                            <DataFieldView label="On Hypertensive Medication?" value={formatYesNo(mRiskData.hypertension_on_meds, "N/A")} />
                                            <DataFieldView label="Diabetes" value={formatYesNo(mRiskData.diabetes)} />
                                            <DataFieldView label="On Diabetic Medication?" value={formatYesNo(mRiskData.diabetes_on_meds, "N/A")} />
                                            <DataFieldView label="High Cholesterol" value={formatYesNo(mRiskData.high_cholesterol)} />
                                            <DataFieldView label="On Cholesterol Medication?" value={formatYesNo(mRiskData.cholesterol_on_meds, "N/A")} />
                                            <DataFieldView label="Currently Smoking" value={formatYesNo(mRiskData.currently_smoking)} />
                                            <DataFieldView label="Years of Smoking" value={formatChoice(mRiskData.smoking_duration, "N/A")} />
                                            <DataFieldView label="Formerly a Smoker but subsequently stopped?" value={formatYesNo(mRiskData.former_smoker)} />
                                            <DataFieldView label="Intake of >1 Standard Alcoholic Drink Per Day?" value={formatYesNo(mRiskData.heavy_alcohol)} />
                                            <DataFieldView label="Physical Exercise" value={formatYesNo(mRiskData.exercises)} />
                                            <DataFieldView label="Physical Exercise Frequency" value={formatChoice(mRiskData.exercise_frequency, "N/A")} />
                                            <DataFieldView label="Intake of well-balanced diet" value={formatYesNo(mRiskData.balanced_diet)} />
                                            <DataFieldView label="Sleeps 6 hours a day?" value={formatYesNo(mRiskData.sleeps_6_hours)} />
                                        </div>
                                    </>
                                )
                            },
                            {
                                id: "laboratory",
                                label: "Laboratory Screenings",
                                content: (
                                    <>
                                        <header>
                                            <h1 className="font-bold">
                                                Hypertension
                                            </h1>
                                        </header>

                                        <DataFieldView label="Screening Date" value={new Date(mLabData.filter(entry => entry.test_type === "hypertension")[0].test_date).toLocaleDateString("en-GB", {
                                            year: "numeric",
                                            month: "2-digit",
                                            day: "2-digit"
                                        })} />

                                        <DataFieldView label="Hypertension Status/Result" value={mLabData.filter(entry => entry.test_type === "hypertension")[0].result_text} />

                                        <div className="flex flex-row gap-2">
                                            <DataFieldView label="1st Reading" value={`${mBpData.filter(entry => entry.reading_no === 1)[0].systolic}/${mBpData.filter(entry => entry.reading_no === 1)[0].diastolic}`} />
                                            <DataFieldView label="2nd Reading" value={`${mBpData.length > 1 ? mBpData.filter(entry => entry.reading_no === 2)[0].systolic : "N"}/${mBpData.length > 1 ? mBpData.filter(entry => entry.reading_no === 2)[0].diastolic : "A"}`} />
                                            {/* Legit bad code ^^^^ by Yuuna, for Yuuna */}
                                        </div>

                                        <LineSeparator />

                                        <header>
                                            <h1 className="font-bold">
                                                Type 2 Diabetes Mellitus
                                            </h1>
                                        </header>

                                        <DataFieldView label="Result" value={mLabData.filter(entry => entry.test_type === "diabetes")[0].result_text} />

                                    </>
                                )
                            },
                        ]}
                    />
                </section>
            </main>
        </div >
    );
}
