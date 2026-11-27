"use client"

import { createClient } from "@/lib/supabase/client";
import { useEffect } from "react";

export default function SessionRefresh() {
    useEffect(() => {
        async function handle() {
            const supabase = await createClient();
            supabase.auth.refreshSession();
        }

        handle();
    }, [])

    return null;
}