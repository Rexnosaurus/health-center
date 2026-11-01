"use client"
import Link from "next/link"
import { Input } from "@/components/ui/input";
import { useState } from "react";
import DatabaseInterface from "@/lib/utils/db/DatabaseInterface";
import SupabaseDB from "@/lib/utils/db/SupabaseDB";

export default function Dashboard() {

    
    return (
        <div className="fixed inset-x-0 bottom-0 top-[48px] overflow-hidden w-full p-8 bg-white">
            <header className="flex items-start justify-between">
                <div>
                    <p className="text-xs font-medium uppercase tracking-[0.2em] text-[#a24b27]">Printing</p>
                    <h1 className="mt-2 text-4xl font-medium tracking-tight text-[#1c2038]">Monthly Report</h1>
                </div>
            </header>

            <div className="bg-white border-gray-200 rounded-xl p-5 shadow-sm">
                <h3 className="text-lg font-semibold text-[#1c2038]">Target Client List Report</h3>
            </div>
        </div>
    );
}