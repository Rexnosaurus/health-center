import { createClient } from "@/lib/supabase/server";
import SupabaseDB from "../utils/db/SupabaseDB";
import DatabaseInterface, { Data } from "../utils/db/DatabaseInterface";

export async function getPatientCount(): Promise<number> {
  const supabase = await createClient();

  // test, not final
  /*
  const { count, error } = await supabase
    .from("maternal_care_patients")
    .select("*", { count: "exact", head: true })

  if (error) {
    console.log("getPatientCount(Maternal): ", error.message);
    return 0;
  }
  */

  // Testing trial integration of SupabaseDB within the maternal care card. 10/10/2026
  const db: DatabaseInterface = new SupabaseDB(supabase);
  const data: Data = await db.select(
    "maternal_care_patients",
    "*",
    [],
    { count: "exact", head: true }
  );

  if(data['error']) {
    throw data['error'];
  }

  return (data['count'] as number) ?? 0;
}