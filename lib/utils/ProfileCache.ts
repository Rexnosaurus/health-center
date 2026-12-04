import "server-only";
import { cache } from "react";
import { redirect, notFound } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import SupabaseAuth from "./auth/SupabaseAuth";

export const getProfile = cache(async () => {
  const auth = new SupabaseAuth(await createClient());
  return auth.getProfileData();
});

export async function requireAdmin() {
  const profile = await getProfile();
  if (!profile) redirect("/login");
  if (!profile.is_active || profile.role !== "admin") notFound(); // ← midwife → 404
  return profile;
}
