import { createClient } from "@/lib/supabase/server";
import SupabaseDB from "@/lib/utils/db/SupabaseDB";

export default async function PatientCount() {
    const supabase = await createClient();
    const db = new SupabaseDB(supabase);

    const { data, error } = await db.rpc("count_distinct_patients");
    if (error) {
        console.error("count_distinct_patients failed:", error);
        return <>-</>;
    }

    return <>{Number((data as unknown[] | null)?.[0] ?? 0)}</>;
}