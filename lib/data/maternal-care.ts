import { createClient } from "@/lib/supabase/server";

export async function getPatientCount(): Promise<number> {
  const supabase = await createClient();

  // test, not final
  const { count, error } = await supabase
    .from("maternal_care_patients")
    .select("*", { count: "exact", head: true })

  if (error) {
    console.log("getPatientCount(Maternal): ", error.message);
    return 0;
  }

  return count ?? 0;
}