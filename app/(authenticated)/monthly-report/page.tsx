"use client";
import Link from "next/link";
import { Input } from "@/components/ui/input";
import { useState } from "react";
import DatabaseInterface from "@/lib/utils/db/DatabaseInterface";
import SupabaseDB from "@/lib/utils/db/SupabaseDB";

export default function Dashboard() {
  return (
    <div className="fixed inset-x-0 bottom-0 top-[48px] overflow-hidden w-full p-8 bg-white">
      <header className="flex items-start justify-between">
        <div>
          <p className="text-xs font-medium uppercase tracking-[0.2em] text-[#a24b27]">
            Printing
          </p>
          <h1 className="mt-2 text-4xl font-medium tracking-tight text-[#1c2038]">
            Monthly Report
          </h1>
        </div>
      </header>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="bg-white border border-gray-300 rounded-xl p-5 shadow-sm">
          <h3 className="text-sm font-semibold text-gray-700">
            Target Client List Report
          </h3>
          <p className="text-xs text-gray-500 mt-1">6 pages Landscape</p>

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
          <h3 className="text-sm font-semibold text-gray-700">
            Monthly Patient Report
          </h3>
          <p className="text-xs text-gray-500 mt-1">2 pages Landscape</p>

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
