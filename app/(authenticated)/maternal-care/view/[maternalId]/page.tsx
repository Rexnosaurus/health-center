import DataFieldView from "@/components/shared/DataFieldView";
import { createClient } from "@/lib/supabase/server";
import DatabaseInterface from "@/lib/utils/db/DatabaseInterface";
import SupabaseDB from "@/lib/utils/db/SupabaseDB";
import { error } from "console";
import BackButton from "@/components/layout/Back";
import LineSeparator from "@/components/layout/LineSeparator"
import Tabs from "@/components/shared/Tabs";
import Link from "next/link";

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



export default async function MaternalViewPage(
    { params }: { params: { maternalId: string } }
) {
    const supabase = await createClient();
    const db: DatabaseInterface = new SupabaseDB(supabase);
    const id = (await params).maternalId;
    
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
        <div className="flex flex-col gap-4 min-h-full h-fit max-h-full md:h-full md:min-h-0 md:overflow-hidden px-8 md:px-12 py-4 bg-gray-100">
            <div className={`flex items-center justify-center bg-white px-3 py-2 ${BOX_SHADOW} ${BORDERS} border-slate-100 w-fit`}>
                <BackButton />
            </div>

            <main className="flex flex-col md:grid md:grid-cols-[1fr_2fr] gap-4 md:gap-8 w-full flex-1 min-h-0 md:grid-rows-[minmax(0,1fr)]">
                {/* LEFT */}
                <section className={`${SECTION_STYLES} md:overflow-y-auto`}>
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
                        <DataFieldView label="Date Registered" value={`${new Date(mPatData.date_registered).toLocaleDateString()}`} />
                        <DataFieldView label="Registered By" value={`${mPatData.registered_by}`} />
                    </div>

                </section>



                {/* RIGHT */}
                <section className={`${SECTION_STYLES} md:min-h-0 md:overflow-hidden`}>
                    <header className="grid grid-cols-[1fr_auto] justify-center items-center">
                        <h1 className={`${SECTION_HEADER_STYLE}`}> Maternal Assessment</h1>
                    </header>

                    <Tabs
                        contentClassName={FIELD_CONTAINER_STYLE}
                        tabs={[
                        {
                            id: "prenatal-1",
                            label: "Prenatal Care Part 1",
                            content: (
<>
                        <div className="md:grid md:grid-cols-3 gap-3">
                        <DataFieldView label="Weight" value={`${mRiskData.weight_kg}`} units="kg" />
                        <DataFieldView label="Height" value={`${mRiskData.height_cm}`} units="cm" />
                        <DataFieldView label="BMI" value={`${mRiskData.bmi}`} units="kg/m²" />
                        </div>

                        <div className="md:grid md:grid-cols-2 gap-3">
                        <DataFieldView label="Last Menstrual Period (LMP)" value={`${new Date(mPatData.lmp_date).toLocaleDateString()}`} />
                        <DataFieldView label="Expected Date of Delivery (EDD)" value={`${new Date(mPatData.edd).toLocaleDateString()}`} />
                        <DataFieldView label="Gravida" value={`${mRiskData.gravida}`} />
                        <DataFieldView label="Parity" value={`${mRiskData.gravida}`} />
                        </div>
                        <div className= "md:grid md:grid-cols-3 gap-3">
                        <DataFieldView label="Visit 1 (1st Tri)" value={`${new Date(mPatData.edd).toLocaleDateString()}`} />
                        <DataFieldView label="Blood Pressure (Systolic)" value={`${mRiskData.personal_hx_heart_attack_stroke}`} />
                        <DataFieldView label="Blood Pressure (Diastolic)" value={`${mRiskData.personal_hx_heart_attack_stroke}`} />
                        <DataFieldView label="Visit 2 (2nd Tri)" value={`${new Date(mPatData.edd).toLocaleDateString()}`} />
                        <DataFieldView label="Blood Pressure (Systolic)" value={`${mRiskData.personal_hx_heart_attack_stroke}`} />
                        <DataFieldView label="Blood Pressure (Diastolic)" value={`${mRiskData.personal_hx_heart_attack_stroke}`} />
                        <DataFieldView label="Visit 3 (2nd Tri)" value={`${new Date(mPatData.edd).toLocaleDateString()}`} />
                        <DataFieldView label="Blood Pressure (Systolic)" value={`${mRiskData.personal_hx_heart_attack_stroke}`} />
                        <DataFieldView label="Blood Pressure (Diastolic)" value={`${mRiskData.personal_hx_heart_attack_stroke}`} />
                        <DataFieldView label="Visit 4 (3rd Tri)" value={`${new Date(mPatData.edd).toLocaleDateString()}`} />
                        <DataFieldView label="Blood Pressure (Systolic)" value={`${mRiskData.personal_hx_heart_attack_stroke}`} />
                        <DataFieldView label="Blood Pressure (Diastolic)" value={`${mRiskData.personal_hx_heart_attack_stroke}`} />
                        <DataFieldView label="Visit 5 (3rd Tri)" value={`${new Date(mPatData.edd).toLocaleDateString()}`} />
                        <DataFieldView label="Blood Pressure (Systolic)" value={`${mRiskData.personal_hx_heart_attack_stroke}`} />
                        <DataFieldView label="Blood Pressure (Diastolic)" value={`${mRiskData.personal_hx_heart_attack_stroke}`} />
                        <DataFieldView label="Visit 6 (3rd Tri)" value={`${new Date(mPatData.edd).toLocaleDateString()}`} />
                        <DataFieldView label="Blood Pressure (Systolic)" value={`${mRiskData.personal_hx_heart_attack_stroke}`} />
                        <DataFieldView label="Blood Pressure (Diastolic)" value={`${mRiskData.personal_hx_heart_attack_stroke}`} />
                        <DataFieldView label="Visit 7 (3rd Tri)" value={`${new Date(mPatData.edd).toLocaleDateString()}`} />
                        <DataFieldView label="Blood Pressure (Systolic)" value={`${mRiskData.personal_hx_heart_attack_stroke}`} />
                        <DataFieldView label="Blood Pressure (Diastolic)" value={`${mRiskData.personal_hx_heart_attack_stroke}`} />
                        <DataFieldView label="Visit 8 (3rd Tri)" value={`${new Date(mPatData.edd).toLocaleDateString()}`} />
                        <DataFieldView label="Blood Pressure (Systolic)" value={`${mRiskData.personal_hx_heart_attack_stroke}`} />
                        <DataFieldView label="Blood Pressure (Diastolic)" value={`${mRiskData.personal_hx_heart_attack_stroke}`} />
                        </div>
                        <div className= "md:grid md:grid-cols-2 gap-3">
                        <DataFieldView label="Completed 8ANC?" value={`${mRiskData.personal_hx_heart_attack_stroke}`} />
                        <DataFieldView label="With Elevated BP?" value={`${mRiskData.family_hx_heart_attack_stroke}`} />
                        <DataFieldView label="High BP & Referred?" value={`${mRiskData.hypertension}`} />
                        <DataFieldView label="Date Referred" value={`${new Date(mPatData.edd).toLocaleDateString()}`} />
                        <DataFieldView label="Danger Signs?" value={`${mRiskData.hypertension_on_meds}`} />
                        <DataFieldView label="Specify Danger Signs" value={`${mRiskData.diabetes}`} />
                        <DataFieldView label="Residency Status" value={`${mRiskData.diabetes_on_meds}`} />
                        <DataFieldView label="Date" value={`${mRiskData.high_cholesterol}`} />
                        <DataFieldView label="Nutritional Status" value={`${mRiskData.cholesterol_on_meds}`} />
                        </div>
                        <div className= "md:grid md:grid-cols-3 gap-3">
                        <DataFieldView label="TD 1" value={`${new Date(mPatData.edd).toLocaleDateString()}`} />
                        <DataFieldView label="TD 2" value={`${new Date(mPatData.edd).toLocaleDateString()}`} />
                        <DataFieldView label="TD 3" value={`${new Date(mPatData.edd).toLocaleDateString()}`} />
                        <DataFieldView label="TD 4" value={`${new Date(mPatData.edd).toLocaleDateString()}`} />
                        <DataFieldView label="TD 5" value={`${new Date(mPatData.edd).toLocaleDateString()}`} />
                        </div>
</>
                            ),
                        },
                        {
                            id: "prenatal-2",
                            label: "Prenatal Care Part 2",
                            content: (
<>
                        <div className="md:grid md:grid-cols-2 gap-3">
                        <DataFieldView label="Deworming Tablet during 2nd Trimester" value={`${mRiskData.cholesterol_on_meds}`} />
                        <DataFieldView label="Date" value={`${new Date(mPatData.edd).toLocaleDateString()}`} />
                        </div>
                        <h2>IFA Supplement</h2>
                        <div className="md:grid md:grid-cols-2 gap-3">
                        <DataFieldView label="No. of Tablets" value={`${mRiskData.cholesterol_on_meds}`} />
                        <DataFieldView label="Visit 1 (1st Tri)" value={`${new Date(mPatData.edd).toLocaleDateString()}`} />
                        <DataFieldView label="No. of Tablets" value={`${mRiskData.cholesterol_on_meds}`} />
                        <DataFieldView label="Visit 2 (2nd Tri)" value={`${new Date(mPatData.edd).toLocaleDateString()}`} />
                        <DataFieldView label="No. of Tablets" value={`${mRiskData.cholesterol_on_meds}`} />
                        <DataFieldView label="Visit 3 (2nd Tri)" value={`${new Date(mPatData.edd).toLocaleDateString()}`} />
                        <DataFieldView label="No. of Tablets" value={`${mRiskData.cholesterol_on_meds}`} />
                        <DataFieldView label="Visit 4 (3rd Tri)" value={`${new Date(mPatData.edd).toLocaleDateString()}`} />
                        <DataFieldView label="No. of Tablets" value={`${mRiskData.cholesterol_on_meds}`} />
                        <DataFieldView label="Visit 5 (3rd Tri)" value={`${new Date(mPatData.edd).toLocaleDateString()}`} />
                        <DataFieldView label="No. of Tablets" value={`${mRiskData.cholesterol_on_meds}`} />
                        <DataFieldView label="Visit 6 (3rd Tri)" value={`${new Date(mPatData.edd).toLocaleDateString()}`} />
                        <DataFieldView label="IFA Completed?" value={`${mRiskData.cholesterol_on_meds}`} />
                        <DataFieldView label="Date Completed" value={`${new Date(mPatData.edd).toLocaleDateString()}`} />
                        </div>
                        <h2>MM Supplement</h2>
                        <div className="md:grid md:grid-cols-2 gap-3">
                        <DataFieldView label="No. of Tablets" value={`${mRiskData.cholesterol_on_meds}`} />
                        <DataFieldView label="Visit 1 (1st Tri)" value={`${new Date(mPatData.edd).toLocaleDateString()}`} />
                        <DataFieldView label="No. of Tablets" value={`${mRiskData.cholesterol_on_meds}`} />
                        <DataFieldView label="Visit 2 (2nd Tri)" value={`${new Date(mPatData.edd).toLocaleDateString()}`} />
                        <DataFieldView label="No. of Tablets" value={`${mRiskData.cholesterol_on_meds}`} />
                        <DataFieldView label="Visit 3 (2nd Tri)" value={`${new Date(mPatData.edd).toLocaleDateString()}`} />
                        <DataFieldView label="No. of Tablets" value={`${mRiskData.cholesterol_on_meds}`} />
                        <DataFieldView label="Visit 4 (3rd Tri)" value={`${new Date(mPatData.edd).toLocaleDateString()}`} />
                        <DataFieldView label="No. of Tablets" value={`${mRiskData.cholesterol_on_meds}`} />
                        <DataFieldView label="Visit 5 (3rd Tri)" value={`${new Date(mPatData.edd).toLocaleDateString()}`} />
                        <DataFieldView label="No. of Tablets" value={`${mRiskData.cholesterol_on_meds}`} />
                        <DataFieldView label="Visit 6 (3rd Tri)" value={`${new Date(mPatData.edd).toLocaleDateString()}`} />
                        <DataFieldView label="MM Completed?" value={`${mRiskData.cholesterol_on_meds}`} />
                        <DataFieldView label="Date Completed" value={`${new Date(mPatData.edd).toLocaleDateString()}`} />
                        </div>
                        <h2>CC Supplement</h2>
                        <div className="md:grid md:grid-cols-2 gap-3">
                        <DataFieldView label="No. of Tablets" value={`${mRiskData.cholesterol_on_meds}`} />
                        <DataFieldView label="Visit 2 (2nd Tri)" value={`${new Date(mPatData.edd).toLocaleDateString()}`} />
                        <DataFieldView label="No. of Tablets" value={`${mRiskData.cholesterol_on_meds}`} />
                        <DataFieldView label="Visit 3 (2nd Tri)" value={`${new Date(mPatData.edd).toLocaleDateString()}`} />
                        <DataFieldView label="No. of Tablets" value={`${mRiskData.cholesterol_on_meds}`} />
                        <DataFieldView label="Visit 4 (3rd Tri)" value={`${new Date(mPatData.edd).toLocaleDateString()}`} />
                        <DataFieldView label="CC Completed?" value={`${mRiskData.cholesterol_on_meds}`} />
                        <DataFieldView label="Date Completed" value={`${new Date(mPatData.edd).toLocaleDateString()}`} />
                        </div>
</>
                            ),
                        },
                        {
                            id: "laboratory",
                            label: "Laboratory Screenings",
                            content: (
<>
                        <h2>CBC / HGB & HCT</h2>
                        <div className= "md:grid md:grid-cols-2 gap-3">
                        <DataFieldView label="Date Screened" value={`${new Date(mPatData.edd).toLocaleDateString()}`} />
                        <DataFieldView label="Result" value={`${mRiskData.personal_hx_heart_attack_stroke}`} />
                        </div>
                        <h2>GESTATIONAL DIABETES</h2>
                        <div className= "md:grid md:grid-cols-2 gap-3">
                        <DataFieldView label="Date Screened" value={`${new Date(mPatData.edd).toLocaleDateString()}`} />
                        <DataFieldView label="Result" value={`${mRiskData.personal_hx_heart_attack_stroke}`} />
                        </div>
                        <h2>HEPATITIS B</h2>
                        <div className= "md:grid md:grid-cols-2 gap-3">
                        <DataFieldView label="Date Screened" value={`${new Date(mPatData.edd).toLocaleDateString()}`} />
                        <DataFieldView label="Result" value={`${mRiskData.personal_hx_heart_attack_stroke}`} />
                        </div>
                        <h2>HIV</h2>
                        <div className= "md:grid md:grid-cols-2 gap-3">
                        <DataFieldView label="Date Screened" value={`${new Date(mPatData.edd).toLocaleDateString()}`} />
                        <DataFieldView label="Result" value={`${mRiskData.personal_hx_heart_attack_stroke}`} />
                        </div>
                        <h2>SYPHILLIS</h2>
                        <div className= "md:grid md:grid-cols-2 gap-3">
                        <DataFieldView label="Date Screened" value={`${new Date(mPatData.edd).toLocaleDateString()}`} />
                        <DataFieldView label="Result" value={`${mRiskData.personal_hx_heart_attack_stroke}`} />
                        <DataFieldView label="Date of Confirmatory" value={`${new Date(mPatData.edd).toLocaleDateString()}`} />
                        <DataFieldView label="Given at least 1 dose of Benzathine Penicillin 2.4 MU at lest 30 days prior to delivery" value={`${mRiskData.personal_hx_heart_attack_stroke}`} />
                        </div>
</>
                            ),
                        },
                        {
                            id: "intrapartum",
                            label: "Intrapartum Care",
                            content: (
<>
                        <div className= "md:grid md:grid-cols-2 gap-3">
                        <DataFieldView label="Delivery Outcome" value={`${mRiskData.personal_hx_heart_attack_stroke}`} />
                        <DataFieldView label="Delivery Type" value={`${mRiskData.personal_hx_heart_attack_stroke}`} />
                        <DataFieldView label="Date of Delivery" value={`${new Date(mPatData.edd).toLocaleDateString()}`} />
                        <DataFieldView label="Time of Delivery" value={`${new Date(mPatData.edd).toLocaleDateString()}`} /> {/*supposed to be time*/}
                        <DataFieldView label="Sex" value={`${mRiskData.personal_hx_heart_attack_stroke}`} />
                        <DataFieldView label="Weight" value={`${mRiskData.personal_hx_heart_attack_stroke}`} />
                        <DataFieldView label="Birth Weight" value={`${mRiskData.personal_hx_heart_attack_stroke}`} />
                        <DataFieldView label="Place of Delivery" value={`${mRiskData.personal_hx_heart_attack_stroke}`} />
                        <DataFieldView label="Facility Type" value={`${mRiskData.personal_hx_heart_attack_stroke}`} />
                        <DataFieldView label="Birth Attendant" value={`${mRiskData.personal_hx_heart_attack_stroke}`} />
                        <DataFieldView label="Specify Other Attendant" value={`${mRiskData.personal_hx_heart_attack_stroke}`} />
                        </div>
</>
                            ),
                        },
                        {
                            id: "postpartum",
                            label: "Postpartum Care",
                            content: (
<>
                        <div className= "md:grid md:grid-cols-3 gap-3">
                        <DataFieldView label="Visit 1 (Within 24 hours)" value={`${new Date(mPatData.edd).toLocaleDateString()}`} />
                        <DataFieldView label="Blood Pressure (Systolic)" value={`${mRiskData.personal_hx_heart_attack_stroke}`} />
                        <DataFieldView label="Blood Pressure (Diastolic)" value={`${mRiskData.personal_hx_heart_attack_stroke}`} />
                        <DataFieldView label="Visit 2 (On day 3)" value={`${new Date(mPatData.edd).toLocaleDateString()}`} />
                        <DataFieldView label="Blood Pressure (Systolic)" value={`${mRiskData.personal_hx_heart_attack_stroke}`} />
                        <DataFieldView label="Blood Pressure (Diastolic)" value={`${mRiskData.personal_hx_heart_attack_stroke}`} />
                        <DataFieldView label="Visit 3 (7-14 days)" value={`${new Date(mPatData.edd).toLocaleDateString()}`} />
                        <DataFieldView label="Blood Pressure (Systolic)" value={`${mRiskData.personal_hx_heart_attack_stroke}`} />
                        <DataFieldView label="Blood Pressure (Diastolic)" value={`${mRiskData.personal_hx_heart_attack_stroke}`} />
                        <DataFieldView label="Visit 4 (6 weeks after birth)" value={`${new Date(mPatData.edd).toLocaleDateString()}`} />
                        <DataFieldView label="Blood Pressure (Systolic)" value={`${mRiskData.personal_hx_heart_attack_stroke}`} />
                        <DataFieldView label="Blood Pressure (Diastolic)" value={`${mRiskData.personal_hx_heart_attack_stroke}`} />
                        </div>
                        <div className= "md:grid md:grid-cols-2 gap-3">
                        <DataFieldView label="Completed 8ANC?" value={`${mRiskData.personal_hx_heart_attack_stroke}`} />
                        <DataFieldView label="With Elevated BP?" value={`${mRiskData.family_hx_heart_attack_stroke}`} />
                        <DataFieldView label="High BP & Referred?" value={`${mRiskData.hypertension}`} />
                        <DataFieldView label="Date Referred" value={`${new Date(mPatData.edd).toLocaleDateString()}`} />
                        <DataFieldView label="Danger Signs?" value={`${mRiskData.hypertension_on_meds}`} />
                        <DataFieldView label="Specify Danger Signs" value={`${mRiskData.diabetes}`} />
                        <DataFieldView label="Residency Status" value={`${mRiskData.diabetes_on_meds}`} />
                        <DataFieldView label="Date" value={`${mRiskData.high_cholesterol}`} />
                        </div>
                        <h2>IFA Supplement</h2>
                        <div className="md:grid md:grid-cols-2 gap-3">
                        <DataFieldView label="No. of Tablets" value={`${mRiskData.cholesterol_on_meds}`} />
                        <DataFieldView label="Visit 1 (1st Tri)" value={`${new Date(mPatData.edd).toLocaleDateString()}`} />
                        <DataFieldView label="No. of Tablets" value={`${mRiskData.cholesterol_on_meds}`} />
                        <DataFieldView label="Visit 2 (2nd Tri)" value={`${new Date(mPatData.edd).toLocaleDateString()}`} />
                        <DataFieldView label="No. of Tablets" value={`${mRiskData.cholesterol_on_meds}`} />
                        <DataFieldView label="Visit 3 (2nd Tri)" value={`${new Date(mPatData.edd).toLocaleDateString()}`} />
                        <DataFieldView label="IFA Completed?" value={`${mRiskData.cholesterol_on_meds}`} />
                        <DataFieldView label="Date Completed" value={`${new Date(mPatData.edd).toLocaleDateString()}`} />
                        <DataFieldView label="Completed 200,000 I.U of Vitamin A Supplementation?" value={`${mRiskData.cholesterol_on_meds}`} />
                        <DataFieldView label="Date Completed" value={`${new Date(mPatData.edd).toLocaleDateString()}`} />
                        </div>
</>
                            ),
                        },
                        ]}
                    />
                </section>
            </main>
        </div>
    );
}
