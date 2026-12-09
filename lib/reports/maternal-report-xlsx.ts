import ExcelJS from "exceljs";
import path from "node:path";
import type { MaternalReportRow } from "@/lib/services/maternal-report";

const SHEET = "MaternalCare";

interface Block {
    cols: { a0: string; a1: string; a2: string; t: string };
    rows: Record<string, number>;
}

const LEFT: Block = {
    // E = 10-14, F = 15-19, G = 20-49, H = TOTAL
    cols: { a0: "E", a1: "F", a2: "G", t: "H" }, 
    rows: {
        anc8_completed_resident: 7,
        anc8_completed_transin: 9,
        anc_tracked_resident: 12,
        anc_tracked_transin: 14,
        // Row b3 "TRANS-OUT (with MOV) before completing 8ANC"
        td_transout_before_8anc: 15,
        anc_bmi_normal: 17,
        anc_bmi_low: 18,
        anc_bmi_high: 19,
        td_first_pregnancy_2doses: 21,
        td_multipara_3doses: 23,

        total_deliveries: 30,
        anc8_completed_delivered: 31,
        shp_physician: 33,
        shp_nurse: 34,
        shp_midwife: 35,
        fbd_public: 37,
        fbd_private: 38,
        delivery_vaginal: 40,
        delivery_cesarean: 41,
        delivery_vaginal_cesarean: 42,

        pnc4_completed_resident: 48,
        pnc4_completed_transin: 50,
        pnc4_due_resident: 53,
        pnc4_due_transin: 54,
        pnc4_transout: 55,
    },
};

const RIGHT: Block = {
    // N = 10-14, O = 15-19, P = 20-49, Q = TOTAL
    cols: { a0: "N", a1: "O", a2: "P", t: "Q" }, 
    rows: {
        iron_folic_completed: 6,
        mms_completed: 9,
        calcium_completed: 11,
        anemia_screened: 13,
        anemia_diagnosed: 14,
        gdm_screened: 16,
        gdm_positive: 18,
        deworming_one_dose: 21,
        bp_measured_each_anc: 23,
        bp_high_referred: 25,

        outcome_full_term: 31,
        outcome_pre_term: 32,
        outcome_fetal_death: 33,
        outcome_abortion: 34,

        pp_iron_folic_completed: 47, // merged N47:N48 anchor
        pp_vitamin_a_completed: 49, // merged N49:N50 anchor
        pp_bp_measured_each_pnc: 52,
        // 2b1 "postpartum women with BP measured during each prenatal visit"
        pp_bp_measured_each_anc: 54,
        // 2b2 anchor row of the merged N56:Q57 block
        pp_bp_high_referred: 56,
    },
};

export async function buildMaternalReport(rows: MaternalReportRow[], monthLabel: string) {
    const templatePath = path.join(process.cwd(), "lib/reports/templates/maternal.xlsx");
    const wb = new ExcelJS.Workbook();
    await wb.xlsx.readFile(templatePath);

    wb.worksheets
        .filter((w) => w.name !== SHEET)
        .forEach((w) => wb.removeWorksheet(w.id));

    const ws = wb.getWorksheet(SHEET);
    if (!ws) throw new Error(`Template is missing the "${SHEET}" sheet.`);

    const lookup = new Map(rows.map((r) => [`${r.metric}|${r.age_group}`, r.total]));

    // 1. Populate Left & Right Blocks
    for (const block of [LEFT, RIGHT]) {
        for (const [key, row] of Object.entries(block.rows)) {
            const age0 = lookup.get(`${key}|10-14`) ?? 0;
            const age1 = lookup.get(`${key}|15-19`) ?? 0;
            const age2 = lookup.get(`${key}|20-49`) ?? 0;
            const { a0, a1, a2, t } = block.cols;

            const cellA0 = ws.getCell(`${a0}${row}`);
            cellA0.value = age0;
            cellA0.numFmt = "0";

            const cellA1 = ws.getCell(`${a1}${row}`);
            cellA1.value = age1;
            cellA1.numFmt = "0";

            const cellA2 = ws.getCell(`${a2}${row}`);
            cellA2.value = age2;
            cellA2.numFmt = "0";

            const cellTotal = ws.getCell(`${t}${row}`);
            cellTotal.value = age0 + age1 + age2;
            cellTotal.numFmt = "0";
        }
    }

    // 2. Populate Livebirths (Male: N, Female: O, Totals: P)
    const livebirths = [
        { row: 37, key: "livebirth_normal_weight" },
        { row: 38, key: "livebirth_low_weight" },
        { row: 39, key: "livebirth_unknown_weight" },
    ];

    for (const lb of livebirths) {
        const male = lookup.get(`${lb.key}|M`) ?? 0;
        const female = lookup.get(`${lb.key}|F`) ?? 0;

        const cellM = ws.getCell(`N${lb.row}`);
        cellM.value = male;
        cellM.numFmt = "0";

        const cellF = ws.getCell(`O${lb.row}`);
        cellF.value = female;
        cellF.numFmt = "0";

        const cellT = ws.getCell(`P${lb.row}`);
        cellT.value = male + female;
        cellT.numFmt = "0";
    }

    return wb.xlsx.writeBuffer();
}