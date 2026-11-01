import { createClient } from "@/lib/supabase/server";
import SupabaseDB from "../utils/db/SupabaseDB";
import DatabaseInterface, { Data } from "../utils/db/DatabaseInterface";

export async function getPatientCount(): Promise<number> {
    const supabase = await createClient();
    const db: DatabaseInterface = new SupabaseDB(supabase);
    const data: Data = await db.select(
        "risk-assessments",
        "*",
        [],
        { count: "exact", head: true }
    );

    if (data['error']) {
        throw data['error'];
    }

    return (data['count'] as number) ?? 0;
}