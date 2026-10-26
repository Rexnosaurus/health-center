"use client"

import Link from "next/link";
import { Input } from "@/components/ui/input";

export default function Dashboard() {
  return (
    <div className="fixed inset-x-0 bottom-0 top-[28px] overflow-hidden w-full p-8 bg-pink-200">
      <header className="flex items-start justify-between">
        <div>
          <p className="text-xs font-medium uppercase tracking-[0.2em] text-[#a24b27]"> TARGET CLIENT LIST</p>
          <h1 className="mt-2 text-4xl font-medium tracking-tight text-[#1c2038]">Maternal Care Clients</h1>
        </div>
        <div>
            <br/>
            <Link href="/maternal-care/addpatient">
                <button className="rounded-lg bg-pink-500 px-3 py-1 text-sm font-medium text-white hover:bg-pink-400">
                    + Add Patient
                </button>
            </Link>
        </div>
      </header>

       <div className="bg-white rounded-lg border-color-pink-500 py-2 px-2">
        <main>
          <div className="flex items-center justify-center gap-4">
            <Input placeholder="Search by name, address, or assessment date" />
            <p>Month</p>
          </div>

          <table className="w-full justify-center bg-white">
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