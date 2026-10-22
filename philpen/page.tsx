"use client"
import Link from "next/link"
import { Input } from "@/components/ui/input";
import { DatePicker } from "@/components/ui/date-picker";
import { useState } from "react";
export default function Dashboard() {
    const [dob, setDob] = useState<Date>()
    return (
        <div className="min-h-screen w-full p-8 bg-blue-200">
            <header className="flex items-start justify-between">
                <div>
                    <p className="text-xs font-medium uppercase tracking-[0.2em] text-[#a24b27]">PHILPEN</p>
                    <h1 className="mt-2 text-4xl font-medium tracking-tight text-[#1c2038]">Risk Assessment Clients</h1>
                </div>
                <div>
                    <br />
                    <Link href="/philpen/addpatient">
                        <button className="rounded-lg bg-blue-500 px-3 py-1 text-sm font-medium text-white hover:bg-blue-400">
                            + Add Patient
                        </button>
                    </Link>
                </div>
            </header>

            <div className="bg-white rounded-lg border-color-blue-500 py-2 px-2">
                <main>
                    <div className="flex items-center justify-center gap-4">
                        <Input placeholder="Search by name, address, or assessment date">
                        </Input>
                        <p>Month</p>
                        <DatePicker value={dob} onChange={setDob} placeholder="Date of birth" />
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