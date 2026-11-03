import { createClient } from "@/lib/supabase/server";
import SupabaseDB from "@/lib/utils/db/SupabaseDB";

export default async function MaternalCount() {
    const supabase = await createClient();
    const db = new SupabaseDB(supabase);

    const { data, error } = await db.rpc("count_distinct_patients_maternal_care");
    if (error) {
        console.error("count_distinct_patients_maternal_care failed:", error);
        return <>-</>;
    }

    return <>{Number((data as unknown[] | null)?.[0] ?? 0)}</>;
}