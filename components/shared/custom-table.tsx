"use client"

import { createClient } from "@/lib/supabase/client";
import { useState, useRef, useEffect } from "react";
import SupabaseDB from "@/lib/utils/db/SupabaseDB";
import DatabaseInterface from "@/lib/utils/db/DatabaseInterface";


export default function CustomTable({
    mode
} : {
    mode: "risk" | "maternal"
}) {
    const [height, setHeight] = useState(0);
    const ref = useRef(null);

    let colh: string[] = [""];
    let rows: [];

    if(mode == "risk") {
        colh = ["ID", "Name", "Age", "Address", "Status", "Last Edited By", ""];
    }
    else if(mode == "maternal") {
        colh = ["ID"];
    }

    // Height Detector
    useEffect(
        () => {
            if(!ref.current) return;

            const supabase = createClient();
            const db: DatabaseInterface = new SupabaseDB(supabase);

            async function getRows() {
                const {data: riskData, error: riskError} = await db.select(
                    "risk_assessments",
                    "patient_id, assessed_by"
                )

                const {data: patientData, error: patientError} = await db.select(
                    "patients",
                    "first_name, address"
                )
            }

            const observer = new ResizeObserver(
                ([entry]) => {
                    setHeight(entry.contentRect.height);
                }
            );
            observer.observe(ref.current);

            return () => observer.disconnect();
        }, []
    )

    return (
        <div className="flex flex-col w-full h-screen bg-slate-600">
            <div className={`grid grid-rows-1 grid-cols-${colh.length} items-center px-24 w-full bg-red-600`}> {/* Header container | ID, Name, Age, Address, Status, LastEdBy, VIEW */}
                {
                    colh.map(
                        (columns) => {
                            return (<div key={columns} className="w-auto h-auto">{columns}</div>)
                        }
                    )
                }
            </div>
            <div ref={ ref } className="h-full flex flex-col"> {/* Rows container */}
                
            </div>
        </div>
    );
}