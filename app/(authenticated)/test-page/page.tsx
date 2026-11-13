import { createClient } from "@/lib/supabase/server";
import AuthenticationInterface from "@/lib/utils/auth/AuthenticationInterface";
import SupabaseAuth from "@/lib/utils/auth/SupabaseAuth";
import DatabaseInterface from "@/lib/utils/db/DatabaseInterface";
import SupabaseDB from "@/lib/utils/db/SupabaseDB";

export const instant = false;

export default async function TestPage() {
    const supabase = await createClient();
    const db: DatabaseInterface = new SupabaseDB(supabase);
    const auth: AuthenticationInterface = new SupabaseAuth(supabase);

    const { data, error } = await db.select(
        "risk_assessments",
        "*",
        [{
            target: "assessment_id",
            operator: "eq",
            value: 8
        }]
    )

    return (
        <div>

        </div>
    )
}