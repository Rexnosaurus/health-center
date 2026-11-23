"use client"

import { JSX, useEffect, useState } from "react";
import PieChart from "./DoughnutChart";
import { createClient } from "@/lib/supabase/client";

export default function Analytics() {
    // Define all datasets here
    const [crfdTotal, setCrfdTotal] = useState(0);
    const [crfdDataSet, setCrfdDataset] = useState<number[]>([]);

    const cardiovascularDistributionData = {
        labels: ["Healthy", "Heart Attack", "Hypertension", "Diabetic", "Cholesterol", "Smoking", "Alcoholic"],
        datasets: [
            {
                label: `Count`,
                data: crfdDataSet,
                backgroundColor: [
                    "gray",
                    "red",
                    "blue",
                    "green",
                    "pink",
                    "yellow",
                    "orange",
                    "cyan"
                ],
                hoverOffset: 10
            },
        ]
    }

    useEffect(() => {
        async function getData() {
            const supabase = await createClient();

            // Risk Distribution
            const { data: healthyData, error: healthyError, count: healthyCount } = await supabase
            .from("risk_assessments")
            .select("*", {count: "exact"})
            .neq("hypertension", "yes")
            .neq("diabetes", "yes")
            .neq("high_cholesterol", "yes")
            .neq("currently_smoking", "yes")
            .neq("heavy_alcohol", "yes")
            .or("personal_hx_heart_attack_stroke.neq.yes,family_hx_heart_attack_stroke.neq.yes");

            const { data: strData, error: strError, count: strCount } = await supabase
            .from("risk_assessments")
            .select("*", {count: "exact"})
            .or("personal_hx_heart_attack_stroke.eq.yes,family_hx_heart_attack_stroke.eq.yes");

            const { data: hypData, error: hypError, count: hypCount } = await supabase
            .from("risk_assessments")
            .select("*", {count: "exact"})
            .eq("hypertension", "yes");

            const { data: diaData, error: diaError, count: diaCount } = await supabase
            .from("risk_assessments")
            .select("*", {count: "exact"})
            .eq("diabetes", "yes");

            const { data: choData, error: choError, count: choCount } = await supabase
            .from("risk_assessments")
            .select("*", {count: "exact"})
            .eq("high_cholesterol", "yes");

            const { data: smoData, error: smoError, count: smoCount } = await supabase
            .from("risk_assessments")
            .select("*", {count: "exact"})
            .eq("currently_smoking", "yes");

            const { data: alcData, error: alcError, count: alcCount } = await supabase
            .from("risk_assessments")
            .select("*", {count: "exact"})
            .eq("heavy_alcohol", "yes");

            setCrfdTotal((healthyCount as number) + (strCount as number) + (hypCount as number) + (diaCount as number) + (choCount as number) + (smoCount as number) + (alcCount as number));
            setCrfdDataset([(healthyCount as number), (strCount as number), (hypCount as number), (diaCount as number), (choCount as number), (smoCount as number), (alcCount as number)]);

            console.log(crfdDataSet);
        }

        getData();
    }, [])
    
    return (
        <div className="flex flex-row gap-4 w-full h-fit">
            <AnalyticsCard content={
                <div>
                    <header>
                        <h1 className="text-lg tracking-wide uppercase">
                            Cardiovascular Risk Factor Distribution
                        </h1>
                    </header>
                    <PieChart data={cardiovascularDistributionData}/>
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