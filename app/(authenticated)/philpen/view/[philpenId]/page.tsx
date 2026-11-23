import DataFieldView from "@/components/layout/DataFIeldView";
import { createClient } from "@/lib/supabase/server";
import DatabaseInterface from "@/lib/utils/db/DatabaseInterface";
import SupabaseDB from "@/lib/utils/db/SupabaseDB";
import { error } from "console";
import BackButton from "@/components/layout/Back";
import LineSeparator from "@/components/layout/LineSeparator"
import ViewOptions, { Options } from "./ViewOptions";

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

    return (
        <div className="flex flex-col gap-4 min-h-full h-fit px-8 md:px-12 py-4">
            <div className={`flex items-center justify-center bg-white px-3 py-2 ${BOX_SHADOW} ${BORDERS} border-slate-100 w-fit`}>
                <BackButton />
            </div>

            <main className="flex flex-col md:grid md:grid-cols-[1fr_2fr] gap-4 md:gap-8 w-full min-h-full h-fit">
                {/* LEFT */}
                <section className={`${SECTION_STYLES}`}>
                    <header>
                        <h1 className={`${SECTION_HEADER_STYLE}`}> Patient Information </h1>
                    </header>
                    
                    <LineSeparator />

                    <div className={`${FIELD_CONTAINER_STYLE}`}>
                        <DataFieldView label="Full Name" hint="first, middle, last" value={`${mPatData.first_name} ${mPatData.middle_name} ${mPatData.last_name}`} />
                        <DataFieldView label="Sex" value={`${mPatData.sex}`} />
                        
                        {/* 
                            Not indenting this, and other similar divs is a
                            DELIBERATE and INTENTIONAL CHOICE.
                            This was done to reduce reading difficulty
                            during development.
                            
                            - Yuuna
                        */}
                        <div className="lg:grid lg:grid-cols-[auto_auto] gap-3 w-full items-end">
                        <DataFieldView label="Birth Date" hint="mm/dd/yyyy" hintCapitalized={false} value={`${new Date(mPatData.birth_date).toLocaleDateString("en-US", {day: '2-digit', month: '2-digit', year: 'numeric'})}`} />
                        <DataFieldView label="Age" value={`${Math.floor((new Date().getTime() - new Date(mPatData.birth_date).getTime()) / (1000 * 60 * 60 * 24 * 365.25))}`} units="Y/A" />
                        </div>

                        <DataFieldView label="Address" value={`${mPatData.address}`} />
                        <DataFieldView label="Contact" value={`${mPatData.contact_number}`} />
                        <DataFieldView label="Date Registered" value={`${new Date(mPatData.date_registered).toLocaleDateString()}`} />
                        <DataFieldView label="Registered By" value={`${mPatData.registered_by}`} />
                    </div>

                </section>



                {/* RIGHT */}
                <section className={`${SECTION_STYLES}`}>
                    <header className="grid grid-cols-[1fr_auto] justify-center items-center">
                        <h1 className={`${SECTION_HEADER_STYLE}`}> Assessment Results </h1>
                    </header>
                    
                    <LineSeparator />

                    <div className={`${FIELD_CONTAINER_STYLE}`}>
                        <div className="md:grid md:grid-cols-3 gap-3">
                        <DataFieldView label="Weight" value={`${mRiskData.weight_kg}`} units="kg" />
                        <DataFieldView label="Height" value={`${mRiskData.height_cm}`} units="cm" />
                        <DataFieldView label="BMI" value={`${mRiskData.bmi}`} units="kg/m²" />
                        </div>

                        <div className="md:grid md:grid-cols-2 gap-3">
                        <DataFieldView label="History of Heart Attack" value={`${mRiskData.personal_hx_heart_attack_stroke}`} />
                        <DataFieldView label="History of Heart Attack in First Degree Relative" value={`${mRiskData.family_hx_heart_attack_stroke}`} />
                        <DataFieldView label="Hypertension" value={`${mRiskData.hypertension}`} />
                        <DataFieldView label="On Hypertensive Medication?" value={`${mRiskData.hypertension_on_meds}`} />
                        <DataFieldView label="Diabetes" value={`${mRiskData.diabetes}`} />
                        <DataFieldView label="On Diabetic Mediciation?" value={`${mRiskData.diabetes_on_meds}`} />
                        <DataFieldView label="High Cholesterol" value={`${mRiskData.high_cholesterol}`} />
                        <DataFieldView label="On Cholesterol Medication?" value={`${mRiskData.cholesterol_on_meds}`} />
                        <DataFieldView label="Currently Smoking" value={`${mRiskData.currently_smoking}`} />
                        <DataFieldView label="Years of Smoking" value={`${mRiskData.smoking_duration}`} />
                        <DataFieldView label="Formerly a Smoker but subsequently stopped?" value={`${mRiskData.former_smoker}`} />
                        <DataFieldView label="Intake of >1 Standard Alcoholic Drink Per Day?" value={`${mRiskData.heavy_alcohol}`}/>
                        <DataFieldView label="Physical Exercise" value={`${mRiskData.exercises}`} />
                        <DataFieldView label="Physical Exercise Frequency" value={`${mRiskData.exercise_frequency}`} />
                        <DataFieldView label="Intake of well-balanced diet" value={`${mRiskData.balanced_diet}`} />
                        <DataFieldView label="Sleeps 6 hours a day?" value={`${mRiskData.sleeps_6_hours}`} />
                        </div>
                    </div>
                </section>
            </main>
        </div>
    );
}