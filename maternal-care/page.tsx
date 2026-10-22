'use client'

import { createClient } from "@/lib/supabase/client";
import DatabaseInterface from "@/lib/utils/db/DatabaseInterface";
import SupabaseDB from "@/lib/utils/db/SupabaseDB";
import Link from "next/link";

export default function MaternalCare() {
    const supabase = createClient();
    const db: DatabaseInterface = new SupabaseDB(supabase);

    const handleAdd = async () => {
        // Trial integration of DatabaseInterfacee insert
        // Test results: pass
        /*
        const { error, data } = await db.insert(
            "maternal_care_patients",
            {
                first_name: "John2",
                middle_name: "Jehuvah2",
                last_name: "Joestar2",
                sex: "Male",
                birthdate: new Date().toISOString().split('T')[0]
            }
        )
        */

        const { error, data } = await db.select(
            "maternal_care_patients",
            "*"
        )

        if(error) console.log(error);
        if(process.env.NODE_ENV === 'development') console.log(data);
        
    }

    return (
        <div className="min-h-screen w-full bg-pink-200 ">
            {/* test */}
            <Link href="/maternal-care/addpatient">
                <button onClick={handleAdd} className="p-2 rounded-full bg-pink-400 text-white">
                    add client
                </button>
            </Link>
        </div>
    );
}