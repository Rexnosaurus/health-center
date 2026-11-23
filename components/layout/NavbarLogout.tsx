"use client"

import { createClient } from "@/lib/supabase/client"
import AuthenticationInterface from "@/lib/utils/auth/AuthenticationInterface";
import SupabaseAuth from "@/lib/utils/auth/SupabaseAuth";
import { LogOut } from "lucide-react"
import { useRouter } from "next/navigation";

export default function NavbarLogout() {
    const supabase = createClient()
    const auth: AuthenticationInterface = new SupabaseAuth(supabase);
    const router = useRouter();

    return (
        <div>
            <LogOut onClick={async () => {
                console.log("logged out")
                await auth.logout();
                router.refresh();
            }} />
        </div>
    )
}