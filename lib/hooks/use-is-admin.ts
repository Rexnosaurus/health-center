"use client";

import { useEffect, useState } from "react";
import { createClient } from "@/lib/supabase/client";
import SupabaseAuth from "@/lib/utils/auth/SupabaseAuth";

const supabase = createClient();

let adminCheck: Promise<boolean> | null = null;

if (typeof window !== "undefined") {
  supabase.auth.onAuthStateChange(() => {
    adminCheck = null;
  });
}

function loadIsAdmin(): Promise<boolean> {
  if (!adminCheck) {
    adminCheck = new SupabaseAuth(supabase)
      .getProfileData()
      .then((profile) => profile !== null && profile.is_active && profile.role === "admin")
      .catch(() => false);
  }
  return adminCheck;
}

export function useIsAdmin(): boolean {
  const [isAdmin, setIsAdmin] = useState(false);

  useEffect(() => {
    let alive = true;
    loadIsAdmin().then((value) => {
      if (alive) setIsAdmin(value);
    });
    return () => {
      alive = false;
    };
  }, []);

  return isAdmin;
}