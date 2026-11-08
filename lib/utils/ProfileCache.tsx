import { createClient } from "@/lib/supabase/client";
import AuthenticationInterface from "./auth/AuthenticationInterface";
import SupabaseAuth from "./auth/SupabaseAuth";

let profilePromise: Promise<string | undefined> | undefined;

const supabase = createClient();
const auth: AuthenticationInterface = new SupabaseAuth(supabase);

export function getProfile() {
    return (profilePromise ??= (auth as SupabaseAuth).getProfile());
}

export function clearProfile() {
    profilePromise = undefined;
}