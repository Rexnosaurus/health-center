import { createClient } from "@/lib/supabase/server";
import SupabaseDB from "@/lib/utils/db/SupabaseDB";

export default async function RiskAssessedCount() {
    const supabase = await createClient();
    const db = new SupabaseDB(supabase);

    const { data, error } = await db.rpc("count_distinct_patients_risk_assessments");
    if (error) {
        console.error("count_distinct_risk_assessments failed:", error);
        return <>-</>;
    }

    return <>{Number((data as unknown[] | null)?.[0] ?? 0)}</>;
}