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
                    <p className="text-xs font-medium uppercase tracking-[0.2em] text-[#a24b27]">Directory</p>
                    <h1 className="mt-2 text-4xl font-medium tracking-tight text-[#1c2038]">All Patients</h1>
                     <p className="text-xs font-medium uppercase tracking-[0.2em] text-[#a24b27]">Search and open any patients in both list</p>
                </div>
            </header>

            <div className="bg-white rounded-lg border-color-blue-500 py-2 px-2">
                <main>
                    <div className="flex items-center justify-center gap-4">
                        <Input placeholder="Search by name, address, or assessment date">
                        </Input>
                        <p>Month</p>
                    </div>
                    <table className="bg-white w-full justify-center">
                        <thead>
                            <tr>
                                <th>Assessment Date</th>
                                <th>Patient Name</th>
                                <th>Col 3</th>
                            </tr>
                        </thead>

                    </table>
                </main>
            </div>
        </div>
    );
}