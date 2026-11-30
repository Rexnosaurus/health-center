import "server-only";
import { createClient } from "@/lib/supabase/server";
import SupabaseDB from "@/lib/utils/db/SupabaseDB";

export interface ReportRow {
    metric: string;
    sex: "M" | "F";
    total: number;
}

export async function getPhilpenReportRows(month: string): Promise<ReportRow[]> {
    const db = new SupabaseDB(await createClient());
    const result = await db.rpc("get_philpen_report", { p_month: `${month}-01` });

    if (!result || result.error) {
        console.error("getPhilpenReportRows:", result?.error);
        throw new Error("phipen-report.ts Could not load report data.");
    }

    return ((result.data ?? []) as { metric: string; sex: "M" | "F"; total: number | string }[]).map(
        (r) => ({ metric: r.metric, sex: r.sex, total: Number(r.total) }),
    );
}