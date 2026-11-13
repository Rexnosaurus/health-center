import HealthInforgraph from "@/components/layout/health-infograph";
import { createClient } from "@/lib/supabase/server";
import DatabaseInterface from "@/lib/utils/db/DatabaseInterface";
import SupabaseDB from "@/lib/utils/db/SupabaseDB";
import { error } from "console";

export const instant = false // no clue what this does but next.js docs said so.

const SECTION_HEADER_STYLE = "text-2xl font-semibold";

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
        <div className="flex flex-col min-w-screen min-h-screen p-12 flex-wrap">
            <div className="grid md:flex flex-row gap-8 h-fit">
                {/* Top */}
                <div className="flex flex-col min-w-fit bg-blue-100">
                    {/* Left */}
                    <header>
                        <h1 className={SECTION_HEADER_STYLE}>
                            Health Overview
                        </h1>
                    </header>
                    <div className="grid grid-cols-1 grid-rows-4 md:grid-cols-2 md:grid-rows-2 gap-4 bg-red-100 aspect-square w-fit">
                        <HealthInforgraph mode={hypr.mode} title="Hypertension" description={hypr.msg}/>
                        <HealthInforgraph mode="warn" title="Diabetes" description="Has Diabetes, but takes medicine."/>
                        <HealthInforgraph mode="danger" title="High Cholesterol" description="Has high cholesterol and does not take medication."/>
                        <HealthInforgraph mode="good" title="Smoking" description="Does not, and has no history of smoking."/>
                    </div>
                </div>
                <div className="flex flex-col items-center w-full p-8 bg-white">
                    {/* Right */}
                    <header>
                        <h1 className={SECTION_HEADER_STYLE}>
                            Patient Information
                        </h1>
                    </header>
                    <div className="grid grid-cols-2 auto-rows-auto">
                        <DataField label="Full Name" value={`${mPatData.first_name} ${mPatData.middle_name} ${mPatData.last_name}`} />
                    </div>
                </div>
            </div>
            <div className="flex flex-row h-auto">
                {/* Bottom */}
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