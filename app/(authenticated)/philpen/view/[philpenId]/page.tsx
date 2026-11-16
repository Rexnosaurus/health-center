import HealthInforgraph from "@/components/layout/health-infograph";
import DataFieldView from "@/components/layout/DataFIeldView";
import { createClient } from "@/lib/supabase/server";
import DatabaseInterface from "@/lib/utils/db/DatabaseInterface";
import SupabaseDB from "@/lib/utils/db/SupabaseDB";
import { error } from "console";
import BackButton from "./Back";

export const instant = false // no clue what this does but next.js docs said so.

/*
    REUSABLE STYLES HERE
*/

const SECTION_HEADER_STYLE = "text-2xl font-semibold text-gray-700";
const DEBUG_MODE = false;
const BOX_SHADOW = "shadow-[0_0_6px_3px_rgba(0,0,0,0.1)]";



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
        <div className={`grid grid-cols-[1fr_2fr] grid-rows-[auto_1fr] gap-4 w-screen h-full p-4 px-12 ${DEBUG_MODE ? "bg-blue-50" : ""}`}>
            <div className={`flex flex-row col-span-2 h-fit w-fit items-center pl-1 pr-3 py-1 border-x-gray-50 rounded-xl ${BOX_SHADOW}`}>
                <BackButton />
            </div>
            <div className={`flex flex-col h-full w-full rounded-lg p-3 ${BOX_SHADOW} ${DEBUG_MODE ? "bg-blue-200" : ""}`}>
                <header>
                    <h1 className={ SECTION_HEADER_STYLE }>
                        Patient Information
                    </h1>
                </header>
                <span className="h-0 border border-x-gray-50 rounded-2xl m-1" />
                <section className="flex flex-wrap content-start h-full">
                    <DataFieldView label="Full Name" value={`${mPatData.first_name} ${mPatData.middle_name} ${mPatData.last_name}`}/>
                    <DataFieldView label="Birth Date" value={`${new Date(mPatData.birth_date).toLocaleDateString()}`}/>
                    <DataFieldView label="Age" value={`${Math.floor((new Date().getTime() - new Date(mPatData.birth_date).getTime()) / (1000 * 60 * 60 * 24 * 365.25))}`}/>
                    <DataFieldView label="Sex" value={`${mPatData.sex}`}/>
                    <DataFieldView label="Address" value={`${mPatData.address}`}/>
                    <DataFieldView label="Contact" value={`${mPatData.contact_number}`}/>
                    <DataFieldView label="Date Registered" value={`${new Date(mPatData.date_registered).toLocaleDateString()}`}/>
                    <DataFieldView label="Registered By" value={`${mPatData.registered_by}`}/>
                </section>
            </div>
            <div className={`flex flex-col h-fit w-full rounded-lg p-3 ${BOX_SHADOW} ${DEBUG_MODE ? "bg-green-200" : ""}`}>
                <header className="">
                    <h1 className={ SECTION_HEADER_STYLE }>
                        Assessment Results
                    </h1>
                </header>
                <span className="h-0 border border-x-gray-50 rounded-2xl m-1" />
                <section className="flex flex-wrap content-start h-full">
                    <DataFieldView label="Weight" value={`${mRiskData.weight_kg}`} units="kg" />
                    <DataFieldView label="Height" value={`${mRiskData.height_cm}`} units="cm" />
                    <DataFieldView label="BMI" value={`${mRiskData.bmi}`} />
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
                    <DataFieldView label="Intake of >1 Standard Alcoholic Drink Per Day?" value={`${mRiskData.heavy_alcohol}`} infoTip="Consumes more than 10 grams of alcohol daily"/>
                    <DataFieldView label="Physical Exercise" value={`${mRiskData.exercises}`} />
                    <DataFieldView label="Physical Exercise Frequency" value={`${mRiskData.exercise_frequency}`} />
                    <DataFieldView label="Intake of well-balanced diet" value={`${mRiskData.balanced_diet}`} />
                    <DataFieldView label="Sleeps 6 hours a day?" value={`${mRiskData.sleeps_6_hours}`} />
                </section>
            </div>
        </div>
    )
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