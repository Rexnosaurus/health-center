import { getPatientCount } from "@/lib/data/maternal-care";
import { getProfile } from "@/lib/supabase/profile"
import { Suspense } from "react";


//TO DO:
// Realtime Update (Database Changes to Dashboard)
// Hovers

const CARD_STYLE = "w-full bg-white border-2 border-gray-300 rounded-xl px-3 py-2";
const CARD_HEADER_STYLE = "font-semibold text-gray-700";
const CARD_VALUE_STYLE = "text-4xl font-bold";
const CARD_FOOTER_STYLE = "text-gray-700";

//change this to Data something in the future.
async function MaternalCareCount() {
    const count = await getPatientCount();
    return <>{count}</>;
}

//change this to user something in the future.
async function getUserName() {
    const profile = await getProfile();
    return <>{profile?.fullName}</>
}

export default function Dashboard() {
    
    return (
        <div className="flex flex-col px-6 py-4 gap-4 scrollbar-none [&::-webkit-scrollbar]:hidden overflow-auto">
            <div>
                <p className="text-[#A96439] uppercase">
                    Welcome{" "}
                    <Suspense 
                        fallback={"...."}
                    >
                        {getUserName()},
                    </Suspense>
                </p>
                <h1 className="text-4xl font-black">
                    Dashboard
                </h1>
                <p>
                    Reporting Period:
                </p>
            </div>
            <div className="grid lg:grid-cols-4 lg:grid-rows-1 grid-cols-2 grid-rows-2 gap-4">
                <div className={CARD_STYLE}>
                    <h1 className={CARD_HEADER_STYLE}>Maternal Care Patients</h1>
                    <h2 className={CARD_VALUE_STYLE}>
                        <Suspense
                            fallback={<span className="inline-block h-9 w-12 animate-pulse rounded bg-gray-300" />}
                        >
                            <MaternalCareCount />
                        </Suspense>
                    </h2>
                    <p className={CARD_FOOTER_STYLE}>mm/dd/yyyy</p>
                </div>
                <div className={CARD_STYLE}>
                    <h1 className={CARD_HEADER_STYLE}>PhilPEN Assessments</h1>
                    <h2 className={CARD_VALUE_STYLE}>#</h2>
                    <p className={CARD_FOOTER_STYLE}>Ener-o 1, 2026</p>
                </div>
                <div className={CARD_STYLE}>
                    <h1 className={CARD_HEADER_STYLE}>Placeholder</h1>
                    <h2 className={CARD_VALUE_STYLE}>#</h2>
                    <p className={CARD_FOOTER_STYLE}>Placeholder</p>
                </div>
                <div className={CARD_STYLE}>
                    <h1 className={CARD_HEADER_STYLE}>Placeholder</h1>
                    <h2 className={CARD_VALUE_STYLE}>#</h2>
                    <p className={CARD_FOOTER_STYLE}>Placeholder</p>
                </div>
            </div>

            <div>
                <h1 >CHOOSE A LIST</h1>
                <div className="grid md:grid-cols-2 md:grid-rows-1 grid-cols-1 grid-rows-2 gap-4 pt-2" >
                    <div className={CARD_STYLE}>
                        <h1 className={CARD_HEADER_STYLE}>Placeholder</h1>
                        <h2 className={CARD_VALUE_STYLE}>#</h2>
                        <p className={CARD_FOOTER_STYLE}>Placeholder</p>
                    </div>

                    <div className={CARD_STYLE}>
                        <h1 className={CARD_HEADER_STYLE}>Placeholder</h1>
                        <h2 className={CARD_VALUE_STYLE}>#</h2>
                        <p className={CARD_FOOTER_STYLE}>Placeholder</p>
                    </div>
                </div>
            </div>
        </div>
    );
}