"use client";
import BannerCard from "@/components/layout/banner-card";
import { Users } from "lucide-react";
import SearchBar from "@/components/layout/search-bar";
import PatientTable from "@/lib/services/all-patients-table";
import { useRecordSearch } from "@/lib/services/use-record-search";

export default function AllPatients() {
  const s = useRecordSearch("patients", 10);

  return (
    <div className="bg-gradient-to-t from-green-300 to-white inset-x-0 bottom-0 top-[48px] overflow-hidden w-full p-6">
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
          <div className="bg-green-400">
            <SearchBar
              search={s.search}
              onSearch={s.setSearch}
              date={s.date}
              onDate={s.setDate}
              onClear={s.clear}
              showClear={s.filtered}
              loading={s.typing || s.loading}
              placeholder="Search by name, address, ID, or contact..."
            />
          </div>
          <div className="border border-t-slate-500 py-2 px-2 bg-white text-center">
            {s.error && (
              <p className="py-2 text-sm text-red-600">{s.error}</p>
            )}
            <PatientTable 
              rows={s.rows} 
              loading={s.loading} 
              startNo={s.from} 
            />
          </div>
        </main>
      </div>

      <footer className="flex items-center justify-between border-t border-[#e2ded2] px-6 py-4">
        <p>
          Showing {s.from} - {s.to} of {s.total} entries
        </p>
        <div className="flex items-center space-x-2">
          <button
            type="button"
            disabled={s.page <= 1}
            onClick={() => s.setPage(s.page - 1)}
            className="bg-green-600 text-white px-2 rounded-sm disabled:opacity-50"
          >
            {"<"}
          </button>
          <input
            type="text"
            inputMode="numeric"
            value={s.page}
            onChange={(e) => {
              const n = Number(e.target.value);
              if (Number.isFinite(n) && n >= 1 && n <= s.pages) s.setPage(n);
            }}
            className="w-[40px] text-center"
            aria-label="Page number"
          />
          <span className="text-sm text-gray-600">/ {s.pages}</span>
          <button
            type="button"
            disabled={s.page >= s.pages}
            onClick={() => s.setPage(s.page + 1)}
            className="bg-green-600 text-white px-2 rounded-sm disabled:opacity-50"
          >
            {">"}
          </button>
        </div>
      </footer>
    </div>
  );
}