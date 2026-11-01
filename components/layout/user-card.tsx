"use client";

import { getProfile } from "@/lib/supabase/profile";
import { createClient } from "@/lib/supabase/client";
import AuthenticationInterface from "@/lib/utils/auth/AuthenticationInterface";
import SupabaseAuth from "@/lib/utils/auth/SupabaseAuth";
import { useEffect, useState, useMemo, use } from "react";

const supabase = createClient();
const auth: AuthenticationInterface = new SupabaseAuth(supabase);
const profile_name = await (auth as SupabaseAuth).getProfile();

export default async function UserCard() {
  return (
    <div className="flex items-center gap-3">
      <div className="flex flex-col leading-tight xl:flex">
        <span className="text-xs font-semibold text-gray-900">
          {profile_name || "Unnamed user"}
        </span>
        <span className="text-xs capitalize text-gray-600">{/*profile.role*/}</span>
      </div>
      <div>
        
      </div>
    </div>
  );
}