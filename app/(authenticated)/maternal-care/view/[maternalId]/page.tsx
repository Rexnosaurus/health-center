import { Fragment } from "react";
import DataFieldView from "@/components/shared/DataFieldView";
import { createClient } from "@/lib/supabase/server";
import DatabaseInterface from "@/lib/utils/db/DatabaseInterface";
import SupabaseDB from "@/lib/utils/db/SupabaseDB";
import BackButton from "@/components/layout/Back";
import LineSeparator from "@/components/layout/LineSeparator"
import Tabs from "@/components/shared/Tabs";

export const instant = false // no clue what this does but next.js docs said so.

/*
    REUSABLE STYLES HERE
*/

const BOX_SHADOW = "shadow-[0_0_0.5rem_1px_rgba(0,0,0,0.1)]";
const BORDERS = "border rounded-xl";
const SECTION_HEADER_STYLE = "text-2xl font-medium text-slate-800 tracking-tight leading-relaxed select-none";
const SECTION_STYLES = `flex flex-col w-full h-full bg-white ${BOX_SHADOW} ${BORDERS} px-6 py-4`;
const FIELD_CONTAINER_STYLE = `flex flex-col gap-2`;

/*
    VALUE FORMATTERS (all safe for null / undefined)
*/

const EMPTY = "—";

const txt = (v: unknown): string =>
    v === null || v === undefined || v === "" ? EMPTY : String(v).split(' ').map(word => word.charAt(0).toUpperCase() + word.slice(1)).join(' ');

const fmtDate = (v: unknown): string => {
    if (!v) return EMPTY;
    const d = new Date(v as string);
    return isNaN(d.getTime()) ? EMPTY : d.toLocaleDateString();
};

const fmtTime = (v: unknown): string => {
    if (!v) return EMPTY;
    const d = new Date(v as string);
    return isNaN(d.getTime())
        ? EMPTY
        : d.toLocaleTimeString("en-US", { hour: "2-digit", minute: "2-digit" });
};

const yesNo = (v: unknown): string =>
    v === null || v === undefined ? EMPTY : v ? "Yes" : "No";

const isPostpartum = (phase: unknown): boolean =>
    String(phase ?? "").toLowerCase().includes("post");

interface MaternalDetails {
    labs: {
        confirmatory_date: any,
        confirmatory_positive: any,
        created_at: any,
        created_by: any,
        date_screened: any,
        id: any,
        is_positive: any,
        maternal_care_id: any,
        remarks: any,
        test: any,
        treated_benzathine: any
    }[],
    patient: {
        address: any,
        birth_date: any,
        contact_number: any,
        date_registered: any,
        first_name: any,
        full_name: any,
        last_name: any,
        middle_name: any,
        patient_id: Number,
        sex: any,
        suffix: any
    },
    record: {
        age_at_registration: any,
        age_group: any,
        baby_sex: any,
        birth_attendant: any,
        birth_attendant_other: any,
        birth_weight_category: any,
        birth_weight_g: any,
        bmi: any,
        bmi_category: any,
        calcium_completed_on: any,
        created_at: any,
        created_by: any,
        date_registered: any,
        delivered_at: any,
        delivery_outcome: any,
        delivery_place: any,
        delivery_remarks: any,
        delivery_type: any,
        edd: any,
        facility_type: any,
        gravida: any,
        iron_completed_on: any,
        iron_regimen: any,
        lab_remark: any,
        lmp: any,
        maternal_care_id: any,
        mm_completed_on: any,
        parity: any,
        patient_id: any,
        pnc_ifa_completed_on: any,
        postpartum_remark: any,
        postpartum_residency: any,
        postpartum_transfer_date: any,
        prenatal_residency: any,
        prenatal_transfer_date: any,
        remarks: any,
        status: any,
        updated_at: any,
        vitamin_a_completed_on: any
    },
    summary: {
        anc_high_bp: any,
        anc_visits: any,
        completed_8anc: any,
        pnc_visits: any
    },
    supplements: {
        created_at: any,
        created_by: any,
        date_given: any,
        id: any,
        maternal_care_id: any,
        supplement: any,
        tablets: any,
        visit_no: any
    }[],
    visits: {
        bp_diastolic: any,
        bp_systolic: any,
        created_at: any,
        created_by: any,
        danger_signs: [],
        high_bp: any,
        id: any,
        maternal_care_id: any,
        phase: any,
        referred_on: any,
        remarks: any,
        trimester: any,
        visit_date: any,
        visit_no: any
    }[]
}

type Visit = MaternalDetails["visits"][number];
type Supplement = MaternalDetails["supplements"][number];
type Lab = MaternalDetails["labs"][number];

const PRENATAL_VISITS = [
    { no: 1, label: "Visit 1 (1st Tri)" },
    { no: 2, label: "Visit 2 (2nd Tri)" },
    { no: 3, label: "Visit 3 (2nd Tri)" },
    { no: 4, label: "Visit 4 (3rd Tri)" },
    { no: 5, label: "Visit 5 (3rd Tri)" },
    { no: 6, label: "Visit 6 (3rd Tri)" },
    { no: 7, label: "Visit 7 (3rd Tri)" },
    { no: 8, label: "Visit 8 (3rd Tri)" },
];

const POSTPARTUM_VISITS = [
    { no: 1, label: "Visit 1 (Within 24 hours)" },
    { no: 2, label: "Visit 2 (On day 3)" },
    { no: 3, label: "Visit 3 (7-14 days)" },
    { no: 4, label: "Visit 4 (6 weeks after birth)" },
];

// Date + systolic + diastolic for one visit
function VisitBPFields({ label, visit }: { label: string; visit?: Visit }) {
    return (
        <>
            <DataFieldView label={label} value={fmtDate(visit?.visit_date)} />
            <DataFieldView label="Blood Pressure (Systolic)" value={txt(visit?.bp_systolic)} />
            <DataFieldView label="Blood Pressure (Diastolic)" value={txt(visit?.bp_diastolic)} />
        </>
    );
}

// No. of tablets + visit date for one supplement row
function SupplementFields({ label, row }: { label: string; row?: Supplement }) {
    return (
        <>
            <DataFieldView label="No. of Tablets" value={txt(row?.tablets)} />
            <DataFieldView label={label} value={fmtDate(row?.date_given)} />
        </>
    );
}

// Date screened + result for one lab test
function LabFields({ lab }: { lab?: Lab }) {
    return (
        <>
            <DataFieldView label="Date Screened" value={fmtDate(lab?.date_screened)} />
            <DataFieldView
                label="Result"
                value={lab?.is_positive === null || lab?.is_positive === undefined ? EMPTY : lab.is_positive ? "Positive" : "Negative"}
            />
        </>
    );
}

export default async function MaternalViewPage(
    { params }: { params: { maternalId: string } }
) {
    const supabase = await createClient();
    const db: DatabaseInterface = new SupabaseDB(supabase);
    const id = (await params).maternalId;

    const { data, error: matError } = await (db as SupabaseDB).rpc(
        "get_maternal_care_detail",
        {
            p_maternal_care_id: id
        }
    );

    const matData: MaternalDetails = (data as MaternalDetails[])[0];

    if (matError) console.log(matError)

    const { data: assessorData, error: assessorError } = await (db as SupabaseDB).select(
        "users",
        "full_name",
        [{
            target: "id",
            operator: "eq",
            value: matData.record.created_by
        }]
    );

    if (assessorError) console.log(assessorError);

    /*
        DERIVED DATA FOR THE RIGHT SECTION
    */
    const record = matData.record;
    const summary = matData.summary;
    const visits: Visit[] = matData.visits ?? [];
    const supplements: Supplement[] = matData.supplements ?? [];
    const labs: Lab[] = matData.labs ?? [];

    const prenatalVisits = visits.filter(v => !isPostpartum(v.phase));
    const postpartumVisits = visits.filter(v => isPostpartum(v.phase));

    const visitByNo = (list: Visit[], no: number) =>
        list.find(v => Number(v.visit_no) === no);

    // Referral / danger signs, computed per phase
    const phaseSummary = (list: Visit[]) => {
        const highBp = list.some(v => v.high_bp);
        const referred = list.filter(v => v.referred_on);
        const signs = Array.from(new Set(list.flatMap(v => v.danger_signs ?? [])));
        return {
            highBp: list.length ? highBp : null,
            highBpAndReferred: list.length ? list.some(v => v.high_bp && v.referred_on) : null,
            dateReferred: referred.length ? referred[referred.length - 1].referred_on : null,
            hasDangerSigns: list.length ? signs.length > 0 : null,
            dangerSigns: signs.length ? signs.join(", ") : null,
        };
    };

    const prenatalSummary = phaseSummary(prenatalVisits);
    const postpartumSummary = phaseSummary(postpartumVisits);

    // Supplements are matched by name (case-insensitive)
    const suppName = (s: Supplement) => String(s.supplement ?? "").toLowerCase();
    const isPnc = (s: Supplement) => suppName(s).includes("pnc") || suppName(s).includes("postpartum");
    const isIfa = (s: Supplement) => !isPnc(s) && (suppName(s).includes("ifa") || suppName(s).includes("iron"));
    const isMm = (s: Supplement) => !isPnc(s) && (suppName(s).includes("mm") || suppName(s).includes("multiple"));
    const isCc = (s: Supplement) => !isPnc(s) && (suppName(s).includes("cc") || suppName(s).includes("calcium"));
    const isDeworm = (s: Supplement) => /deworm|albendazole|mebendazole/.test(suppName(s));

    const suppByVisit = (match: (s: Supplement) => boolean, no: number) =>
        supplements.find(s => match(s) && Number(s.visit_no) === no);

    const dewormRow = supplements.find(isDeworm);

    // Labs are matched by test name (case-insensitive)
    const labFind = (...keys: string[]) =>
        labs.find(l => keys.some(k => String(l.test ?? "").toLowerCase().includes(k)));

    const cbcLab = labFind("cbc", "hgb", "hct", "hemoglobin");
    const gdmLab = labFind("gestational", "gdm", "diabetes");
    const hepBLab = labFind("hepatitis", "hep b", "hbsag");
    const hivLab = labFind("hiv");
    const syphLab = labFind("syphilis", "syphillis");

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
                        <DataFieldView label="Full Name" hint="first, middle, last" value={`${matData.patient.first_name} ${matData.patient.middle_name ?? ""} ${matData.patient.last_name}`} />
                        <DataFieldView label="Sex" value={`${matData.patient.sex}`} />

                        {/* 
                            Not indenting this, and other similar divs is a
                            DELIBERATE and INTENTIONAL CHOICE.
                            This was done to reduce reading difficulty
                            during development.
                            
                            - Yuuna
                        */}
                        <div className="lg:grid lg:grid-cols-[minmax(0,auto)_minmax(0,auto)] gap-3 w-full items-end">
                            <DataFieldView label="Birth Date" hint="mm/dd/yyyy" hintCapitalized={false} value={`${new Date(matData.patient.birth_date).toLocaleDateString("en-US", { day: '2-digit', month: '2-digit', year: 'numeric' })}`} />
                            <DataFieldView label="Age" value={`${Math.floor((new Date().getTime() - new Date(matData.patient.birth_date).getTime()) / (1000 * 60 * 60 * 24 * 365.25))}`} units="Y/A" />
                        </div>

                        <DataFieldView label="Address" value={`${matData.patient.address}`} />
                        <DataFieldView label="Date Registered" value={`${new Date(matData.patient.date_registered).toLocaleDateString()}`} />
                        <DataFieldView label="Registered By" value={txt((assessorData as { full_name: string }[] | null)?.[0]?.full_name)} />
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
                                            <DataFieldView label="Age at Registration" value={txt(record.age_at_registration)} units="Y/A" />
                                            <DataFieldView label="BMI" value={txt(record.bmi)} units="kg/m²" />
                                            <DataFieldView label="BMI Category" value={txt(record.bmi_category)} />
                                        </div>

                                        <div className="md:grid md:grid-cols-2 gap-3">
                                            <DataFieldView label="Last Menstrual Period (LMP)" value={fmtDate(record.lmp)} />
                                            <DataFieldView label="Expected Date of Delivery (EDD)" value={fmtDate(record.edd)} />
                                            <DataFieldView label="Gravida" value={txt(record.gravida)} />
                                            <DataFieldView label="Parity" value={txt(record.parity)} />
                                        </div>
                                        <div className="md:grid md:grid-cols-3 gap-3">
                                            {PRENATAL_VISITS.map(({ no, label }) => (
                                                <Fragment key={no}>
                                                    <VisitBPFields label={label} visit={visitByNo(prenatalVisits, no)} />
                                                </Fragment>
                                            ))}
                                        </div>
                                        <div className="md:grid md:grid-cols-2 gap-3">
                                            <DataFieldView label="Completed 8ANC?" value={yesNo(summary?.completed_8anc)} />
                                            <DataFieldView label="With Elevated BP?" value={yesNo(summary?.anc_high_bp ?? prenatalSummary.highBp)} />
                                            <DataFieldView label="High BP & Referred?" value={yesNo(prenatalSummary.highBpAndReferred)} />
                                            <DataFieldView label="Date Referred" value={fmtDate(prenatalSummary.dateReferred)} />
                                            <DataFieldView label="Danger Signs?" value={yesNo(prenatalSummary.hasDangerSigns)} />
                                            <DataFieldView label="Specify Danger Signs" value={txt(prenatalSummary.dangerSigns)} />
                                            <DataFieldView label="Residency Status" value={txt(record.prenatal_residency)} />
                                            <DataFieldView label="Date" value={fmtDate(record.prenatal_transfer_date)} />
                                            <DataFieldView label="Nutritional Status" value={txt(record.bmi_category)} />
                                        </div>
                                        {/* No TD (tetanus-diphtheria) data exists in MaternalDetails yet. */}
                                        <div className="md:grid md:grid-cols-3 gap-3">
                                            <DataFieldView label="TD 1" value={EMPTY} />
                                            <DataFieldView label="TD 2" value={EMPTY} />
                                            <DataFieldView label="TD 3" value={EMPTY} />
                                            <DataFieldView label="TD 4" value={EMPTY} />
                                            <DataFieldView label="TD 5" value={EMPTY} />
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
                                            <DataFieldView label="Deworming Tablet during 2nd Trimester" value={dewormRow ? "Yes" : EMPTY} />
                                            <DataFieldView label="Date" value={fmtDate(dewormRow?.date_given)} />
                                        </div>
                                        {(matData.record.iron_regimen === "ifa") ? 
                                        <>
                                            <h2>IFA Supplement</h2>
                                            <div className="md:grid md:grid-cols-2 gap-3">
                                                {PRENATAL_VISITS.slice(0, 6).map(({ no, label }) => (
                                                    <Fragment key={no}>
                                                        <SupplementFields label={label} row={suppByVisit(isIfa, no)} />
                                                    </Fragment>
                                                ))}
                                                <DataFieldView label="IFA Completed?" value={yesNo(!!record.iron_completed_on)} />
                                                <DataFieldView label="Date Completed" value={fmtDate(record.iron_completed_on)} />
                                            </div>
                                        </>
                                            :
                                        <>
                                            <h2>MM Supplement</h2>
                                            <div className="md:grid md:grid-cols-2 gap-3">
                                                {PRENATAL_VISITS.slice(0, 6).map(({ no, label }) => (
                                                    <Fragment key={no}>
                                                        <SupplementFields label={label} row={suppByVisit(isMm, no)} />
                                                    </Fragment>
                                                ))}
                                                <DataFieldView label="MM Completed?" value={yesNo(!!record.mm_completed_on)} />
                                                <DataFieldView label="Date Completed" value={fmtDate(record.mm_completed_on)} />
                                            </div>
                                        </>
                                        }

                                        <h2>CC Supplement</h2>
                                        <div className="md:grid md:grid-cols-2 gap-3">
                                            {PRENATAL_VISITS.slice(1, 4).map(({ no, label }) => (
                                                <Fragment key={no}>
                                                    <SupplementFields label={label} row={suppByVisit(isCc, no)} />
                                                </Fragment>
                                            ))}
                                            <DataFieldView label="CC Completed?" value={yesNo(!!record.calcium_completed_on)} />
                                            <DataFieldView label="Date Completed" value={fmtDate(record.calcium_completed_on)} />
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
                                        <div className="md:grid md:grid-cols-2 gap-3">
                                            <LabFields lab={cbcLab} />
                                        </div>
                                        <h2>GESTATIONAL DIABETES</h2>
                                        <div className="md:grid md:grid-cols-2 gap-3">
                                            <LabFields lab={gdmLab} />
                                        </div>
                                        <h2>HEPATITIS B</h2>
                                        <div className="md:grid md:grid-cols-2 gap-3">
                                            <LabFields lab={hepBLab} />
                                        </div>
                                        <h2>HIV</h2>
                                        <div className="md:grid md:grid-cols-2 gap-3">
                                            <LabFields lab={hivLab} />
                                        </div>
                                        <h2>SYPHILLIS</h2>
                                        <div className="md:grid md:grid-cols-2 gap-3">
                                            <LabFields lab={syphLab} />
                                            <DataFieldView label="Date of Confirmatory" value={fmtDate(syphLab?.confirmatory_date)} />
                                            <DataFieldView label="Given at least 1 dose of Benzathine Penicillin 2.4 MU at lest 30 days prior to delivery" value={yesNo(syphLab?.treated_benzathine)} />
                                        </div>
                                    </>
                                ),
                            },
                            {
                                id: "intrapartum",
                                label: "Intrapartum Care",
                                content: (
                                    <>
                                        <div className="md:grid md:grid-cols-2 gap-3">
                                            <DataFieldView label="Delivery Outcome" value={txt(record.delivery_outcome)} />
                                            <DataFieldView label="Delivery Type" value={txt(record.delivery_type)} />
                                            <DataFieldView label="Date of Delivery" value={fmtDate(record.delivered_at)} />
                                            <DataFieldView label="Time of Delivery" value={fmtTime(record.delivered_at)} />
                                            <DataFieldView label="Sex" value={txt(record.baby_sex)} />
                                            <DataFieldView label="Birth Weight" value={txt(record.birth_weight_g)} units="g" />
                                            <DataFieldView label="Birth Weight Category" value={txt(record.birth_weight_category)} />
                                            <DataFieldView label="Place of Delivery" value={txt(record.delivery_place)} />
                                            <DataFieldView label="Facility Type" value={txt(record.facility_type)} />
                                            <DataFieldView label="Birth Attendant" value={txt(record.birth_attendant)} />
                                            <DataFieldView label="Specify Other Attendant" value={txt(record.birth_attendant_other)} />
                                            <DataFieldView label="Remarks" value={txt(record.delivery_remarks)} />
                                        </div>
                                    </>
                                ),
                            },
                            {
                                id: "postpartum",
                                label: "Postpartum Care",
                                content: (
                                    <>
                                        <div className="md:grid md:grid-cols-3 gap-3">
                                            {POSTPARTUM_VISITS.map(({ no, label }) => (
                                                <Fragment key={no}>
                                                    <VisitBPFields label={label} visit={visitByNo(postpartumVisits, no)} />
                                                </Fragment>
                                            ))}
                                        </div>
                                        <div className="md:grid md:grid-cols-2 gap-3">
                                            <DataFieldView label="Postpartum Visits Completed" value={txt(summary?.pnc_visits)} />
                                            <DataFieldView label="With Elevated BP?" value={yesNo(postpartumSummary.highBp)} />
                                            <DataFieldView label="High BP & Referred?" value={yesNo(postpartumSummary.highBpAndReferred)} />
                                            <DataFieldView label="Date Referred" value={fmtDate(postpartumSummary.dateReferred)} />
                                            <DataFieldView label="Danger Signs?" value={yesNo(postpartumSummary.hasDangerSigns)} />
                                            <DataFieldView label="Specify Danger Signs" value={txt(postpartumSummary.dangerSigns)} />
                                            <DataFieldView label="Residency Status" value={txt(record.postpartum_residency)} />
                                            <DataFieldView label="Date" value={fmtDate(record.postpartum_transfer_date)} />
                                        </div>
                                        <h2>IFA Supplement</h2>
                                        <div className="md:grid md:grid-cols-2 gap-3">
                                            {[1, 2, 3].map((no) => (
                                                <Fragment key={no}>
                                                    <SupplementFields label={`Visit ${no}`} row={suppByVisit(isPnc, no)} />
                                                </Fragment>
                                            ))}
                                            <DataFieldView label="IFA Completed?" value={yesNo(!!record.pnc_ifa_completed_on)} />
                                            <DataFieldView label="Date Completed" value={fmtDate(record.pnc_ifa_completed_on)} />
                                            <DataFieldView label="Completed 200,000 I.U of Vitamin A Supplementation?" value={yesNo(!!record.vitamin_a_completed_on)} />
                                            <DataFieldView label="Date Completed" value={fmtDate(record.vitamin_a_completed_on)} />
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
