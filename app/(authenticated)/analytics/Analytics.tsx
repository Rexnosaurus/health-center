"use client"

import { JSX, useEffect } from "react";
import PieChart from "./PieChart";

export default function Analytics() {
    useEffect(() => {
        async function someAsyncFn() {
            
        }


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
                            Title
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
        <div className={`w-auto h-fit p-5 border-2 border-gray-300 bg-white rounded-3xl ${className}`}>
            { content }
        </div>
    );
}