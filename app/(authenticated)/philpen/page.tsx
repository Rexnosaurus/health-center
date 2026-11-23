"use client";
import Link from "next/link";
import { ViewTable } from "@/lib/services/philpen-table";
import BannerCard from "@/components/layout/banner-card";
import { HeartPulse } from "lucide-react";
import { useState } from "react";

export default function Dashboard() {
  const [page, setPage] = useState(1);
  const [tempPage, setTempPage] = useState(0);

  const [rowCount, setRowCount] = useState(0);


  function pgDown() {
    if(page <= 1) return;
    setPage(page => page - 1);
  }

  function pgUp() {
    // if(page <= 1) return;
    setPage(page => page + 1);
  }

  return (
    <div className="fixed bg-gradient-to-t from-blue-300 to-white inset-x-0 bottom-0 top-[48px] overflow-hidden w-full p-6">
      <BannerCard
        img={{ src: "/static/philpen.png", alt: "Philpen Banner" }}
        icon={<HeartPulse className="h-24 w-24 stroke-1" />}
        overlayColorClassName="bg-gradient-to-r from-blue-500 via-indigo-300 via-55% to-blue-500/35"
        header="Target Client List"
        headerClassName="text-lg"
        main="PhilPEN Risk Assessment"
        mainClassName="text-3xl font-semibold"
        footer="Assess and evaluate patient cardiovascular disease risk factors"
        footerClassName="text-lg"
      />

      <div className="rounded-lg border-color-blue-500 mt-4">
        <main className="bg-blue-400 rounded-lg">
          <div className="pb-2 flex items-center justify-center gap-4 mx-2  py-2 pt-2 bg-blue-400">
            <input
              type="text"
              placeholder="Search by assessment id, name, date..."
              className="w-full border border-slate-500 rounded-md py-1 px-2"
            />

            <input
              type="date"
              name=""
              id=""
              className="border border-slate-950 rounded-md px-2 "
            />
            <Link href="/philpen/addpatient">
              <button className="w-full text-nowrap rounded-lg text-white bg-blue-500 px-3 py-1 text-sm font-medium hover:bg-blue-600">
                + Add Patient
              </button>
            </Link>
          </div>
          <div className="border border-t-slate-500 py-2 px-2  bg-white text-center">
            <ViewTable 
              limit={10}
              offset={page*10-10}
              onLoad={setRowCount}
            />
          </div>
        </main>
      </div>

      <footer className="flex items-center justify-between border-t border-[#e2ded2] px-6 py-4 ">
        <p>
          Showing entries {Math.max((page*10-9), 0)} - {rowCount}
        </p>
        <div className="flex space-x-2 right-0 justify-end">
          <button
            type="button"
            className="bg-blue-600 text-white px-2 rounded-sm"
            onClick={pgDown}
          >
            {"<"}
          </button>
          <input type="number" inputMode="numeric" min="0" name="page" value={page} id="" className="w-[30px] [appearance:textfield] [&::-webkit-inner-spin-button]:appearance-none [&::-webkit-outer-spin-button]:appearance-none text-center"
          onChange={(e) => {
            setPage(e.target.value as unknown as number);
            setTempPage(page);
          }}
          onKeyDown={(e) => {
            if(e.key === `-`) e.preventDefault();
          }}
          onBlur={(e) => {
            if(e.target.value === "") setPage(tempPage)
          }} />
          <button
            type="button"
            className="bg-blue-600 text-white px-2 rounded-sm"
            onClick={pgUp}
          >
            {">"}
          </button>
        </div>
      </footer>
    </div>
  );
}
