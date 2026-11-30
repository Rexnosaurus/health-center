import ExcelJS from "exceljs";
import path from "node:path";
import type { ReportRow } from "@/lib/services/philpen-report";

const SHEET = "PhilPen";

interface Block {
    cols: { m: string; f: string; t: string };
    rows: Record<string, number>;
}

const LEFT: Block = {
    cols: { m: "E", f: "F", t: "G" },
    rows: {
        risk_assessed: 5, smoker: 6, smoker_tobacco: 7, smoker_vape: 8, smoker_both: 9,
        tobacco_intervention: 10, binge: 11, inactive: 12, unhealthy_diet: 13,
        overweight: 14, obese: 15,
        htn_prev: 17, htn_current: 19, htn_identified: 20,
        htn_meds: 21, htn_meds_facility: 22, htn_meds_pocket: 23, htn_meds_both: 24,
        sc_htn_prev: 25, sc_htn_current: 27, sc_htn_identified: 29,
        sc_htn_meds: 31, sc_htn_meds_facility: 32, sc_htn_meds_pocket: 33, sc_htn_meds_both: 34,
        test_name: 35,
    },
};

const RIGHT: Block = {
    cols: { m: "N", f: "O", t: "P" },
    rows: {
        sc_risk_assessed: 4, sc_smoker: 5, sc_smoker_tobacco: 7, sc_smoker_vape: 8,
        sc_smoker_both: 9, sc_tobacco_intervention: 10, sc_binge: 11, sc_inactive: 12,
        sc_unhealthy_diet: 13, sc_overweight: 14, sc_obese: 15,
        dm_prev: 17, dm_current: 19, dm_identified: 20,
        dm_meds: 21, dm_meds_facility: 22, dm_meds_pocket: 23, dm_meds_both: 24,
        sc_dm_prev: 25, sc_dm_current: 27, sc_dm_identified: 29,
        sc_dm_meds: 31, sc_dm_meds_facility: 32, sc_dm_meds_pocket: 33, sc_dm_meds_both: 34,
    },
};

export async function buildPhilpenReport(rows: ReportRow[], monthLabel: string) {
    const templatePath = path.join(process.cwd(), "lib/reports/templates/spredshit.xlsx");
    const wb = new ExcelJS.Workbook();
    await wb.xlsx.readFile(templatePath);

    wb.worksheets
        .filter((w) => w.name !== SHEET)
        .forEach((w) => wb.removeWorksheet(w.id));

    const ws = wb.getWorksheet(SHEET);
    if (!ws) throw new Error(`Template is missing the "${SHEET}" sheet.`);

    const lookup = new Map(rows.map((r) => [`${r.metric}|${r.sex}`, r.total]));

    for (const block of [LEFT, RIGHT]) {
        for (const [key, row] of Object.entries(block.rows)) {
            const male = lookup.get(`${key}|M`) ?? 0;
            const female = lookup.get(`${key}|F`) ?? 0;
            const { m, f, t } = block.cols;

            ws.getCell(`${m}${row}`).value = male;
            ws.getCell(`${f}${row}`).value = female;
            ws.getCell(`${t}${row}`).value = {
                formula: `${m}${row}+${f}${row}`,
                result: male + female,
            };
        }
    }

    ws.getCell("N1").value = `Reporting month: ${monthLabel}`;
    ws.getCell("N1").font = { bold: true };

    return wb.xlsx.writeBuffer();
}