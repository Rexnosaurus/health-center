"use client"
import Link from "next/link"
import { ViewTable } from "@/lib/services/philpen-table";

export default function Dashboard() {
    const total = Number;
    return (
        <div className="fixed inset-x-0 bottom-0 top-[48px] overflow-hidden w-full p-8 bg-[#DCEDFC]">
            <header className="flex items-start justify-between">
                <div>
                    <p className="text-xs font-medium uppercase tracking-[0.2em] text-[#a24b27]">PHILPEN</p>
                    <h1 className="pb-4 mt-2 text-4xl font-medium tracking-tight text-[#1c2038]">Risk Assessment Clients</h1>
                </div>
                <div>
                    <br />
                    <Link href="/philpen/addpatient">
                        <button className="rounded-lg bg-blue-400 px-3 py-1 text-sm font-medium text-white hover:bg-blue-300">
                            + Add Patient
                        </button>
                    </Link>
                </div>
            </header>

            <div className="rounded-lg border-color-blue-500">
                <main className="bg-blue-300 rounded-lg">
                    <div className="pb-2 flex items-center justify-center gap-4 mx-2  py-2 pt-2 bg-blue-300">
                        <input type="text" placeholder="Search by assessment id, name, date..." className="w-full border border-slate-500 rounded-md py-1 px-2" />
                        <p>Month</p>
                        <input type="date" name="" id="" className="border border-slate-950 rounded-md px-2 " />
                    </div>
                    <div className="border border-t-slate-500 py-2 px-2  bg-white text-center">
                        < ViewTable />
                    </div>
                </main>
            </div>

            <footer className="flex items-center justify-between border-t border-[#e2ded2] px-6 py-4 ">
                <p>Showing {1} - {}entries</p>
                <div className="flex space-x-2 right-0 justify-end">
                    <button type="button" className="bg-blue-400 text-white px-2 rounded-sm">
                        {'<'}
                    </button>
                    <input type="text" name="" id="" className="w-[30px]" />
                    <button type="button" className="bg-blue-400 text-white px-2 rounded-sm">
                        {'>'}
                    </button>
                </div>
            </footer>
        </div>
    );
}