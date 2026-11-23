"use client";
import { ViewTable } from "@/lib/services/philpen-table";
import BannerCard from "@/components/layout/banner-card";
import { Users } from "lucide-react";

//from philpen, must change
export default function Dashboard() {
  return (
    <div className="fixed bg-gradient-to-t from-green-300 to-white inset-x-0 bottom-0 top-[48px] overflow-hidden w-full p-6">
      <BannerCard
        img={{ src: "/static/all-patient.png", alt: "All Patient banner" }}
        icon={<Users className="h-24 w-24 stroke-1" />}
        overlayColorClassName="bg-gradient-to-r from-green-600 via-green-300 via-55% to-green-500/35"
        header="All Patient"
        headerClassName="text-lg"
        main="Patient Directory"
        mainClassName="text-3xl font-semibold"
        footer="Search, view, and manage existing patient profiles and records"
        footerClassName="text-lg"
      />

      <div className="rounded-lg border-color-gray-500 mt-4">
        <main className="bg-green-400 rounded-lg">
          <div className="pb-2 flex items-center justify-center gap-4 mx-2  py-2 pt-2 bg-green-400">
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
          </div>
          <div className="border border-t-slate-500 py-2 px-2  bg-white text-center">
            <ViewTable />
          </div>
        </main>
      </div>

      <footer className="flex items-center justify-between border-t border-[#e2ded2] px-6 py-4 ">
        <p>
          Showing {1} - {}entries
        </p>
        <div className="flex space-x-2 right-0 justify-end">
          <button
            type="button"
            className="bg-gray-600 text-white px-2 rounded-sm"
          >
            {"<"}
          </button>
          <input type="text" name="" id="" className="w-[30px]" />
          <button
            type="button"
            className="bg-gray-600 text-white px-2 rounded-sm"
          >
            {">"}
          </button>
        </div>
      </footer>
    </div>
  );
}
