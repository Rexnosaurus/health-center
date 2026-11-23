"use client"

import { JSX, useEffect } from "react";
import PieChart from "./PieChart";
import { createClient } from "@/lib/supabase/client";
import DatabaseInterface from "@/lib/utils/db/DatabaseInterface";
import SupabaseDB from "@/lib/utils/db/SupabaseDB";

export default function Analytics() {
    // Define all datasets here
    let riskDistribution;

    useEffect(() => {
        async function getData() {
            const supabase = await createClient();
            const db: DatabaseInterface = new SupabaseDB(supabase);

            // Risk Distribution
            // - Heart Attack
            const { data: rdData, error: rdError } = await db.select(
                "risk_assessments",
                "*",
                [{
                    target: "",
                    operator: "eq",
                    value: ""
                }],
                
            );
        }

        getData();
    }, [])

    const data = {
        labels: ["Red", "Green", "Blue"],
        datasets: [
            {
                label: "Test Piechart",
                data: [300, 50, 120],
                backgroundColor: [
                    "red",
                    "green",
                    "blue"
                ],
                hoverOffset: 10
            },
        ]
    }
    
    return (
        <div className="flex flex-row gap-4 w-full h-fit">
            <AnalyticsCard content={
                <div>
                    <header>
                        <h1 className="text-lg tracking-wide uppercase">
                            Cardiovascular Risk Factor Distribution
                        </h1>
                    </header>
                    <PieChart data={data}/>
                </div>
            } />
        </div>
    );
}



function AnalyticsCard(
    {
        content,
        className
    } : {
        content : JSX.Element
        className? : string
    }
) {
    return (
        <div className={`w-auto h-fit p-8 border-2 border-gray-300 bg-white rounded-xl ${className}`}>
            { content }
        </div>
    );
}