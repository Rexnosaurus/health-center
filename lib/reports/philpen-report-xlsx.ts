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
    risk_assessed: 5,
    smoker: 6,
    smoker_tobacco: 7,
    smoker_vape: 8,
    smoker_both: 9,
    tobacco_intervention: 10,
    binge: 11,
    inactive: 12,
    unhealthy_diet: 13,
    overweight: 14,
    obese: 15,
    htn_prev: 17,
    htn_current: 19,
    htn_identified: 20,
    htn_meds: 21,
    htn_meds_facility: 22,
    htn_meds_pocket: 23,
    htn_meds_both: 24,
    sc_htn_prev: 25,
    sc_htn_current: 27,
    sc_htn_identified: 29,
    sc_htn_meds: 31,
    sc_htn_meds_facility: 32,
    sc_htn_meds_pocket: 33,
    sc_htn_meds_both: 34,
  },
};

const RIGHT: Block = {
  cols: { m: "N", f: "O", t: "P" },
  rows: {
    sc_risk_assessed: 5,
    sc_smoker: 6,
    sc_smoker_tobacco: 7,
    sc_smoker_vape: 8,
    sc_smoker_both: 9,
    sc_tobacco_intervention: 10,
    sc_binge: 11,
    sc_inactive: 12,
    sc_unhealthy_diet: 13,
    sc_overweight: 14,
    sc_obese: 15,
    dm_prev: 17,
    dm_current: 19,
    dm_identified: 20,
    dm_meds: 21,
    dm_meds_facility: 22,
    dm_meds_pocket: 23,
    dm_meds_both: 24,
    sc_dm_prev: 25,
    sc_dm_current: 27,
    sc_dm_identified: 29,
    sc_dm_meds: 31,
    sc_dm_meds_facility: 32,
    sc_dm_meds_pocket: 33,
    sc_dm_meds_both: 34,
  },
};

async function populatePhilpenWorkbook(rows: ReportRow[], monthLabel: string) {
  const templatePath = path.join(
    process.cwd(),
    "lib/reports/templates/philpen.xlsx",
  );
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

  return { wb, ws };
}

export async function buildPhilpenReport(
  rows: ReportRow[],
  monthLabel: string,
) {
  const { wb } = await populatePhilpenWorkbook(rows, monthLabel);
  return wb.xlsx.writeBuffer();
}

export async function buildPhilpenReportHtml(
  rows: ReportRow[],
  monthLabel: string,
) {
  const { ws } = await populatePhilpenWorkbook(rows, monthLabel);

  const merges = new Map<string, { rowspan: number; colspan: number }>();
  const skipCells = new Set<string>();

  for (const range of Object.values(ws.model.merges || [])) {
    const [start, end] = range.split(":");
    const s = ws.getCell(start);
    const e = ws.getCell(end);
    const r1 = Number(s.row),
      c1 = Number(s.col);
    const r2 = Number(e.row),
      c2 = Number(e.col);

    merges.set(`${r1}:${c1}`, { rowspan: r2 - r1 + 1, colspan: c2 - c1 + 1 });
    for (let r = r1; r <= r2; r++) {
      for (let c = c1; c <= c2; c++) {
        if (r !== r1 || c !== c1) skipCells.add(`${r}:${c}`);
      }
    }
  }

  const escapeHtml = (str: string) =>
    str
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;");

  let tableRows = "";
  for (let r = 1; r <= 35; r++) {
    let cells = "";
    for (let c = 1; c <= 16; c++) {
      if (skipCells.has(`${r}:${c}`)) continue;

      const cell = ws.getCell(r, c);
      const merge = merges.get(`${r}:${c}`);
      const spanAttrs = merge
        ? ` rowspan="${merge.rowspan}" colspan="${merge.colspan}"`
        : "";

      const rawVal =
        cell.value && typeof cell.value === "object" && "result" in cell.value
          ? cell.value.result
          : cell.text || "";

      const displayVal = escapeHtml(String(rawVal ?? ""));
      const isBold = cell.font?.bold ? "font-weight:700;" : "";
      const align = cell.alignment?.horizontal
        ? `text-align:${cell.alignment.horizontal};`
        : typeof rawVal === "number"
          ? "text-align:center;"
          : "text-align:left;";

      const fgArgb =
        cell.fill?.type === "pattern" ? cell.fill.fgColor?.argb : undefined;
      const bg =
        fgArgb && fgArgb.length === 8
          ? `background-color:#${fgArgb.slice(2)};`
          : "";

      cells += `<td${spanAttrs} style="border:1px solid #333;padding:2px 4px;${isBold}${align}${bg}">${displayVal}</td>`;
    }
    tableRows += `<tr>${cells}</tr>`;
  }

  return `<table>${tableRows}</table>`;
}