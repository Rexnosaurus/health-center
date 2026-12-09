import "server-only";
import { createClient } from "@/lib/supabase/server";
import SupabaseDB from "@/lib/utils/db/SupabaseDB";

export interface MaternalReportRow {
    metric: string;
    age_group: "10-14" | "15-19" | "20-49" | "Other" | "M" | "F" | null;
    total: number;
}

export async function getMaternalReportRows(month: string): Promise<MaternalReportRow[]> {
    const db = new SupabaseDB(await createClient());
    const result = await db.rpc("get_maternal_report", { p_month: `${month}-01` });

    if (!result || result.error) {
        console.error("getMaternalReportRows:", result?.error);
        throw new Error("maternal-report.ts Could not load report data.");
    }

    return ((result.data ?? []) as { metric: string; age_group: "15-19" | "20-49"; total: number | string }[]).map(
        (r) => ({ metric: r.metric, age_group: r.age_group, total: Number(r.total) }),
    );
}