import { createClient } from "../supabase/server";
import DatabaseInterface from "../utils/db/DatabaseInterface";
import SupabaseDB from "../utils/db/SupabaseDB";

const supabase = await createClient();

async function GetRiskAssessed() {
    const { data, error } = await supabase.rpc("count_distinct_patients");

    if (error) throw new Error(`Failed to count patients: ${error.message}`);
    return Number(data ?? 0);
}