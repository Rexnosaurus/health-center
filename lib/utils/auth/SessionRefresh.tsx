"use client";

import { createClient } from "@/lib/supabase/client";
import { useEffect } from "react";
import AuthenticationInterface from "./AuthenticationInterface";
import SupabaseAuth from "./SupabaseAuth";

export default function SessionRefresh() {
  useEffect(() => {
    const supabase = createClient();
    const auth: AuthenticationInterface = new SupabaseAuth(supabase);

    async function handle() {
      const { error } = await supabase.auth.refreshSession();
      if (error) window.dispatchEvent(new Event("app:request-failed"));
    }

    handle();
  }, []);

  return null;
}
