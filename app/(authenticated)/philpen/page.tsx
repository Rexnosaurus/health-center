"use client";
import Link from "next/link";
import BannerCard from "@/components/layout/banner-card";
import { ChevronLeft, ChevronRight, HeartPulse, Search } from "lucide-react";
import SearchBar from "@/components/shared/search-bar";
import PhilpenTable from "@/lib/services/philpen-table";
import { useRecordSearch } from "@/lib/services/use-record-search";
import { useState, useEffect } from "react";

export default function PhilPEN() {
  const s = useRecordSearch("philpen", 10);

  const [pageInput, setPageInput] = useState(String(s.page));

  useEffect(() => {
    setPageInput(String(s.page));
  }, [s.page]);

  const commitPage = () => {
    const n = Number(pageInput);
    if (Number.isFinite(n) && n >= 1 && n <= s.pages) {
      s.setPage(Math.floor(n));
    } else {
      setPageInput(String(s.page)); // revert
    }
  };

  return (
    <div className=" bg-gradient-to-t from-blue-200 to-white inset-x-0 bottom-0 top-[48px] w-full min-h-screen h-fit p-6">
      <BannerCard
        img={{ src: "/static/philpen.png", alt: "PhilPEN banner" }}
        icon={<HeartPulse className="h-24 w-24 stroke-1" />}
        overlayColorClassName="bg-gradient-to-r from-blue-500 via-indigo-300 via-55% to-blue-500/35"
        header="Target Client List"
        headerClassName="text-lg"
        main="PhilPEN Risk Assessment"
        mainClassName="text-3xl font-semibold"
        footer="Assess and evaluate patient cardiovascular disease risk factors"
        footerClassName="text-lg"
        imgClassName="top-[-6rem] w-[50%]"
      />

      <div className="rounded-lg border-color-blue-500 mt-4">
        <main className="bg-blue-400 rounded-lg">
          <div className="bg-blue-400">
            <Search className="absolute left-2 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-400" />
            <SearchBar
              search={s.search}
              onSearch={s.setSearch}
              date={s.date}
              onDate={s.setDate}
              onClear={s.clear}
              showClear={s.filtered}
              loading={s.typing || s.loading}
              placeholder="Search by assessment id, name, date..."
            >
              <Link href="/philpen/addpatient">
                <button className="text-nowrap rounded-lg text-white bg-blue-500 px-3 py-1 text-sm font-medium hover:bg-blue-600">
                  + Add Patient
                </button>
              </Link>
            </SearchBar>
          </div>

          <div className="border border-t-slate-500 py-2 px-2 bg-white text-center">
            {s.error && <p className="py-2 text-sm text-red-600">{s.error}</p>}
            <PhilpenTable
              rows={s.rows}
              loading={s.loading}
              startNo={s.from}
              onArchived={s.refresh}
            />
          </div>
        </main>
      </div>

      <footer className="flex items-center justify-between border-t border-[#e2ded2] px-6 py-4">
        <p className="mt-4 flex flex-wrap items-center justify-between gap-3 text-sm text-gray-700">
          Showing {s.from} - {s.to} of {s.total} entries
        </p>
        <div className="flex items-center space-x-2">
          <button
            type="button"
            disabled={s.page <= 1}
            onClick={() => s.setPage(s.page - 1)}
            className="flex h-8 w-8 items-center justify-center rounded-lg border border-slate-200 bg-white hover:bg-slate-50 disabled:opacity-40"
          >
            <ChevronLeft />
          </button>
          <input
            type="text"
            inputMode="numeric"
            value={pageInput}
            onChange={(e) => setPageInput(e.target.value.replace(/[^\d]/g, ""))}
            className="h-8 w-[40px] text-center rounded-lg border px-2 text-sm font-medium"
            onBlur={commitPage}
            onKeyDown={(e) => {
              if (e.key === "Enter") {
                e.currentTarget.blur();
              }
            }}
          />
          <span className="text-sm text-gray-600">/ {s.pages}</span>
          <button
            type="button"
            disabled={s.page >= s.pages}
            onClick={() => s.setPage(s.page + 1)}
            className="flex h-8 w-8 items-center justify-center rounded-lg border border-slate-200 bg-white hover:bg-slate-50 disabled:opacity-40"
          >
            <ChevronRight />
          </button>
        </div>
      </footer>
    </div>
  );
}
