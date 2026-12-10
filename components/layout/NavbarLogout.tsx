"use client"

import { createClient } from "@/lib/supabase/client"
import AuthenticationInterface from "@/lib/utils/auth/AuthenticationInterface";
import SupabaseAuth from "@/lib/utils/auth/SupabaseAuth";
import { DoorOpen, LogOut, SquareArrowRightExit } from "lucide-react"
import { useState } from "react";

const BUTTON_STYLES = `font-semibold px-6 py-2 rounded-2xl border-2 border-black/40 min-w-fit active:scale-95 transition-transform duration-50 ease-linear select-none`;

export default function NavbarLogout() {
    const supabase = createClient()
    const auth: AuthenticationInterface = new SupabaseAuth(supabase);

    const [confirmShown, setConfirmShown] = useState(false);

    return (
        <div>
            <LogOut onClick={() => setConfirmShown(true)} />
            <div className={`absolute left-0 top-0 flex items-center justify-center bg-black/50 w-screen h-screen ${confirmShown ? "visible opacity-100" : "invisible opacity-0"}
            transition-opacity duration-150 ease-out`}
                onClick={(e) => {
                    setConfirmShown(false);
                    e.stopPropagation();
                }}>
                <div className={`grid grid-rows-[auto_1fr_1fr_1.5fr] grid-cols-1 place-items-center w-fit max-w-lg h-fit bg-gray-100 rounded-3xl px-9 py-6 mx-4
                                ${confirmShown ? "visible opacity-100 scale-100" : "invisible opacity-0 scale-90"} transition-transform duration-200 ease-in-out`}
                    onClick={(e) => e.stopPropagation()}>
                    <DoorOpen className={`size-40 stroke-[1px] my-2`} />
                    <header>
                        <h1 className="text-2xl text-center font-semibold select-none">
                            Are you sure you want to logout?
                        </h1>
                    </header>
                    <p className="text-center text-gray-700 px-2 select-none">
                        You will be redirected back to the login page where you can sign back in.
                    </p>
                    <div className="grid grid-cols-2 gap-4 self-end">
                        <button className={`bg-white ${BUTTON_STYLES}`}
                        onClick={(e) => {
                            setConfirmShown(false);
                            e.stopPropagation();
                        }}>
                            No, I don't want to.
                        </button>
                        <button className={`bg-[#d35959] text-gray-200 ${BUTTON_STYLES}`}
                            onClick={async (e) => {
                                await auth.logout();
                                setConfirmShown(false);
                                e.stopPropagation();
                                window.location.href = "/login";
                            }}>
                            Yes, I want to logout.
                        </button>
                    </div>
                </div>
            </div>
        </div>
    )
}