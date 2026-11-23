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

            // Risk Distribution
            // - Heart Attack
            const { data: hData, error: hError } = await supabase
            .from("risk_assessments")
            .select()
            .or("personal_hx_heart_attack_stroke.eq.yes,family_hx_heart_attack_stroke.eq.yes");

            console.log(hData);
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