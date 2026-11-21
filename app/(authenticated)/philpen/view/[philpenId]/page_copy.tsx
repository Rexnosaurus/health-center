import HealthInforgraph from "@/components/layout/health-infograph";
import DataFieldView from "@/components/layout/DataFIeldView";
import { createClient } from "@/lib/supabase/server";
import DatabaseInterface from "@/lib/utils/db/DatabaseInterface";
import SupabaseDB from "@/lib/utils/db/SupabaseDB";
import { error } from "console";
import BackButton from "@/components/layout/Back";

export const instant = false // no clue what this does but next.js docs said so.

/*
    REUSABLE STYLES HERE
*/

const SECTION_HEADER_STYLE = "text-xl font-bold text-slate-800 tracking-tight";
const DEBUG_MODE = true;
const BOX_SHADOW = "shadow-[0_0_0.5rem_1px_rgba(0,0,0,0.1)]";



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

    const { patient_id } = (assData as {[key: string]: any}[])[0];

    const { data: patData, error: patError } = await (db as SupabaseDB).rpc(
        "get_patient",
        {
            p_patient_id: patient_id
        }
    )

    if (patError) console.log(error);

    const mRiskData = (assData as {[key: string]: any}[])[0];
    const mPatData = (patData as {[key: string]: any}[])[0];

    const hypr = resolveAttribute("hypr", {
        f1: mRiskData.hypertension,
        f2: mRiskData.hypertension_on_meds
    });
    const diab = null;
    const hchol = null;
    const smoke = null;

    return (
        <div className={`h-full bg-slate-50/60 p-6 lg:p-10 ${DEBUG_MODE ? "bg-red-400" : ""}`}>
            <div className="flex flex-col max-w-7xl mx-auto gap-4">
                <div className={`flex items-center justify-center bg-white px-3 py-2 rounded-2xl ${BOX_SHADOW} border border-slate-100 w-fit`}>
                    <BackButton />
                </div>
            
                <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                    <div className={`bg-white rounded-3xl p-6 ${BOX_SHADOW} border border-slate-100 flex flex-col`}>
                        <header className="flex items-center justify-between pb-2">
                            <h1 className={ SECTION_HEADER_STYLE }>
                                Patient Information
                            </h1>
                        </header>
                        <span className="h-0 border border-x-gray-50 rounded-2xl m-1" />
                        <section className="space-y-4 pt-2 flex flex-col w-full [&_div]:w-full">
                            <DataFieldView label="Full Name" value={`${mPatData.first_name} ${mPatData.middle_name} ${mPatData.last_name}`}/>
                            <DataFieldView label="Birth Date" value={`${new Date(mPatData.birth_date).toLocaleDateString()}`}/>
                            <div className="grid grid-cols-2 gap-3 w-full">
                                <DataFieldView label="Age" value={`${Math.floor((new Date().getTime() - new Date(mPatData.birth_date).getTime()) / (1000 * 60 * 60 * 24 * 365.25))}`}/>
                                <DataFieldView label="Sex" value={`${mPatData.sex}`}/>
                            </div>
                            <DataFieldView label="Address" value={`${mPatData.address}`}/>
                            <DataFieldView label="Contact" value={`${mPatData.contact_number}`}/>
                            <DataFieldView label="Date Registered" value={`${new Date(mPatData.date_registered).toLocaleDateString()}`}/>
                            <DataFieldView label="Registered By" value={`${mPatData.registered_by}`}/>
                        </section>
                    </div>

                    {/* SECTION SPLIT; R | L */}

                    <div className={`bg-white rounded-3xl p-6 ${BOX_SHADOW} border border-slate-100 flex flex-col lg:col-span-2`}>
                        <header className="flex items-center justify-between pb-2">
                            <h1 className={ SECTION_HEADER_STYLE }>
                                Assessment Results
                            </h1>
                        </header>
                        <span className="h-0 border border-x-gray-50 rounded-2xl m-1" />
                        <section className="space-y-4 pt-2 flex flex-col w-full [&_div]:w-full">

                            <div className="grid grid-cols-3 gap-3 w-full">
                                <DataFieldView label="Weight" value={`${mRiskData.weight_kg}`} units="kg" />
                                <DataFieldView label="Height" value={`${mRiskData.height_cm}`} units="cm" />
                                <DataFieldView label="BMI" value={`${mRiskData.bmi}`} />
                            </div>

                            <div className="grid grid-cols-2 gap-3 w-full">
                                <DataFieldView label="History of Heart Attack" value={`${mRiskData.personal_hx_heart_attack}`} />
                                <DataFieldView label="History of Heart Attack in First Degree Relative" value={`${mRiskData.family_hx_heart_attack}`} />
                                <DataFieldView label="Hypertension" value={`${mRiskData.hypertension}`} />
                                <DataFieldView label="On Hypertensive Medication?" value={`${mRiskData.hypertension_on_meds}`} />
                                <DataFieldView label="Diabetes" value={`${mRiskData.diabetes}`} />
                                <DataFieldView label="On Diabetic Mediciation?" value={`${mRiskData.diabetes_on_meds}`} />
                                <DataFieldView label="High Cholesterol" value={`${mRiskData.high_cholesterol}`} />
                                <DataFieldView label="On Cholesterol Medication?" value={`${mRiskData.cholesterol_on_meds}`} />
                                <DataFieldView label="Currently Smoking" value={`${mRiskData.currently_smoking}`} />
                                <DataFieldView label="Years of Smoking" value={`${mRiskData.smoking_duration}`} />
                                <DataFieldView label="Formerly a Smoker but subsequently stopped?" value={`${mRiskData.former_smoker}`} />
                            <div className="whitespace-nowrap [&_p]:inline">
                                    <DataFieldView label="Intake of >1 Standard Alcoholic Drink Per Day?" value={`${mRiskData.heavy_alcohol}`}/>
                            </div>
                                <DataFieldView label="Physical Exercise" value={`${mRiskData.exercises}`} />
                                <DataFieldView label="Physical Exercise Frequency" value={`${mRiskData.exercise_frequency}`} />
                                <DataFieldView label="Intake of well-balanced diet" value={`${mRiskData.balanced_diet}`} />
                                <DataFieldView label="Sleeps 6 hours a day?" value={`${mRiskData.sleeps_6_hours}`} />
                            </div>
                        </section>
                    </div>
                </div>
            </div>
        </div>
    );
}

/*
    This function is bad... I know.
    I'm sorry, deal with it.
    - Yuuna
*/
function resolveAttribute(
    attribute: "hypr" | "diab" | "hchol" | "smoke",
    factors: {[key: string]: any} // Key naming convention: f1, f1, fn...
) : {
    mode: "good" | "warn" | "danger",
    msg: string
} {
    switch(attribute) {
        case "hypr":
            // has, no med
            if (factors.f1 === "yes" && factors.f2 === "no") {
                return ({
                    mode: "danger",
                    msg: "The patient has Hypertension and is not on medication."
                })
            }
            else if(factors.f1 === "yes" && factors.f2 === "yes") {
                return ({
                    mode: "warn",
                    msg: "The patient has Hypertension, but is on medication."
                })
          }
          else {
                return ({
                    mode: "good",
                    msg: "The patient has no signs of Hypertension."
                })
          }
        case "diab":
            return ({
                mode: "danger",
                msg: "Test"
            })
        case "hchol":
            return ({
                mode: "danger",
                msg: "Test"
            })
        case "smoke":
            return ({
                mode: "danger",
                msg: "Test"
          })
    }
}

function DataField(
    {
        label,
        value,
    } : {
        label: string,
        value: string,
    }
) {
    return (
        <span className="grid grid-cols-[max-content_max-content_1fr] gap-1 items-baseline justify-center bg-red-500">
            <p className="text-right">{ label }</p>
            <p className="text-center">:</p>
            <p className="text-left">{ value }</p>
        </span>
    )
}