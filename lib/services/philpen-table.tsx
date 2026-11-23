"use client";

import { useEffect, useState } from "react";
import { createClient } from "@/lib/supabase/client";
import { RowActions } from "@/components/table/row-actions";
import SupabaseDB from "../utils/db/SupabaseDB";
import DatabaseInterface from "../utils/db/DatabaseInterface";
import { useRouter } from "next/navigation";    

interface Row {
    id: number;
    patient_name: string;
    cardiovascular_risk_factors: string[];
    assessment_date: string;
}

export function ViewTable(
    {
        limit,
        offset,
        onLoad
    } : {
        limit: number,
        offset: number,
        onLoad: any;
    }
) {
    const supabase = createClient();
    const db: DatabaseInterface = new SupabaseDB(supabase);

    const router = useRouter();

    const [rows, setRows] = useState<Row[]>([]);
    const [loading, setLoading] = useState(true);
    const [error] = useState<string>();

    useEffect(() => {
        async function load() {
            const { data, count, error } = await (db as SupabaseDB).rpc(
                "get_risk_assessments",
                {
                    p_limit: limit,
                    p_offset: offset
                },
                {
                    count: "exact"
                }
            );
            if (error) console.log(error);
            
            // Make null risk factors show "None"
            data?.forEach((content, index) => {
                if((data[index] as {[key: string]: unknown}).cardiovascular_risk_factors === null) {
                    (data[index] as {[key: string]: unknown}).cardiovascular_risk_factors = "None";
                }
            })
            setRows((data as Row[]) ?? []);
            onLoad(count);
            setLoading(false);
        }
        load();
    }, [limit, offset]);
    if (loading) return <p>Loading…</p>;
    if (error) return <p>Error: {error}</p>;
    if (rows.length === 0) return <p className="text-center">No assessments found.</p>;

    return (
        <table className="w-full border-collapse divide-y divide-black/20   ">
            <thead className=" bg-[#ffaeae]">
                <tr className="divide-x divide-blue-900">
                    <th>Assessment Id</th>
                    <th>Patient Name</th>
                    <th>Cardiovascular Risk Factors</th>
                    <th>Assessment Date</th>
                    <th></th>
                </tr>
            </thead>
            <tbody className="divide-y divide-black/20">
                {rows.map((r, i) => (
                    <tr key={`${r.id}-${i}`} className="divide-x divide-black/20 transition-colors hover:bg-gray-50"
                    onClick={() => {
                        router.push(`/philpen/view/${r.id}`)
                    }}>
                        <td className="text-center">{r.id}</td>
                        <td className="text-center">{r.patient_name}</td>
                        <td className="text-center">{r.cardiovascular_risk_factors}</td>
                        <td className="text-center">{new Date(r.assessment_date).toLocaleDateString()}</td>
                        <td><RowActions 
                        viewCallback={(e) => {
                            e.stopPropagation();
                            router.push(`/philpen/view/${r.id}`);
                        }}
                        editCallback={(e) => {
                            e.stopPropagation();
                            router.push(`/philpen/edit/${r.id}`);
                        }}
                        deleteCallback={(e) => {
                            e.stopPropagation();
                            console.log("detele");
                        }}
                        /></td>
                    </tr>
                ))}
            </tbody>
        </table>
    );
}