"use client";
import BannerCard from "@/components/layout/banner-card";
import { FileBarChart } from "lucide-react";

export default function Dashboard() {
  return (
    <div className="w-full bg-gradient-to-t from-yellow-200 to-white  fixed inset-x-0 bottom-0 top-[48px] overflow-hidden p-6">
      <BannerCard
        img={{ src: "/static/maderan-card.png", alt: "Admin banner" }}
        icon={<FileBarChart className="h-24 w-24 stroke-1" />}
        overlayColorClassName="bg-gradient-to-r from-yellow-500 via-yellow-300 via-55% to-yellow-500/35"
        header="All Patient"
        headerClassName="text-lg"
        main="Patient Directory"
        mainClassName="text-3xl font-semibold"
        footer="Search, view, and manage existing patient profiles and records"
        footerClassName="text-lg"
      />

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mt-4">
        <div className="bg-white border border-gray-300 rounded-xl p-5 shadow-sm">
          <h3 className="font-semibold text-gray-700">
            Target Client List Report
          </h3>
          <p className="text-gray-500 mt-1">6 pages Landscape</p>

          <div className="flex items-center gap-3 mt-4">
            <button className="px-5 py-2 text-sm font-medium text-gray-600 border border-gray-300 rounded-full hover:bg-gray-300 transition">
              Preview
            </button>
            <button className="px-5 py-2 text-sm font-medium text-white bg-blue-600 rounded-full hover:bg-blue-700 transition">
              Download
            </button>
          </div>
        </div>

        <div className="bg-white border border-gray-300 rounded-xl p-5 shadow-sm">
          <h3 className="font-semibold text-gray-700">
            Monthly Patient Report
          </h3>
          <p className="text-gray-500 mt-1">2 pages Landscape</p>

          <div className="flex items-center gap-3 mt-4">
            <button className="px-5 py-2 text-sm font-medium text-gray-600 border border-gray-300 rounded-full hover:bg-gray-300 transition">
              Preview
            </button>
            <button className="px-5 py-2 text-sm font-medium text-white bg-blue-600 rounded-full hover:bg-blue-700 transition">
              Download
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
