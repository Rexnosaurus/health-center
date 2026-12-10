import BannerCard from "@/components/layout/banner-card";
import PhilpenAnalyticsRoute from "@/components/reports/PhilpenAnalyticsRoute";
import { requireAdmin } from "@/lib/utils/ProfileCache";
import { FileBarChart } from "lucide-react";
import { Suspense } from "react";

async function AdminContent() {
  await requireAdmin();
  return (
    <div className="bg-gradient-to-t from-blue-200 to-white inset-x-0 bottom-0 top-[48px] overflow-hidden w-full min-h-screen h-fit p-6">
      <BannerCard
        img={{
          src: "/static/monthly-report.png",
          alt: "Monthly Report banner",
        }}
        icon={<FileBarChart className="h-24 w-24 stroke-1" />}
        header="Monthly Report"
        headerClassName="text-lg"
        main="Report Generation"
        mainClassName="text-3xl font-semibold"
        footer="Generate and download reports for target client list and monthly patient report"
        footerClassName="text-lg"
      />

      <div className="grid grid-cols-1 md:grid-cols-2 md:grid-rows-2 gap-6 mt-4">
        <div className="bg-white p-4  rounded-lg border border-slate-200 shadow-sm">
          <h3 className="font-semibold text-gray-700">
            Philpen - Risk Assessment
          </h3>
          <div className="flex items-center gap-3 mt-4">
            <form
              action="/monthly-report/philpen/export"
              method="get"
              className="flex flex-wrap items-end gap-2"
            >
              <label className="flex flex-col text-xs text-gray-500">
                Month
                <input
                  type="month"
                  name="month"
                  required
                  className="rounded border p-2 text-sm"
                />
              </label>

              <button
                type="submit"
                className="hidden rounded-full bg-blue-600 px-4 py-2 text-sm font-medium text-white hover:bg-blue-700"
              >
                Download Excel
              </button>

              <button
                type="submit"
                formAction="/monthly-report/philpen/print"
                formTarget="_blank"
                className="rounded-full border border-blue-600 px-4 py-2 text-sm font-medium text-blue-600 hover:bg-blue-50"
              >
                Preview / Print PDF
              </button>
            </form>
          </div>
        </div>

        <div className="bg-white p-4  rounded-lg border border-slate-200 shadow-sm">
          <h3 className="font-semibold text-gray-700">Maternal Care</h3>
          <div className="flex items-center gap-3 mt-4">
            <form
              action="/monthly-report/philpen/export"
              method="get"
              className="flex flex-wrap items-end gap-2"
            >
              <label className="flex flex-col text-xs text-gray-500">
                Month
                <input
                  type="month"
                  name="month"
                  required
                  className="rounded border p-2 text-sm"
                />
              </label>

              <button
                type="submit"
                className="hidden rounded-full bg-blue-600 px-4 py-2 text-sm font-medium text-white hover:bg-blue-700"
              >
                Download Excel
              </button>

              <button
                type="submit"
                formAction="/monthly-report/maternal/print"
                formTarget="_blank"
                className="rounded-full border border-blue-600 px-4 py-2 text-sm font-medium text-blue-600 hover:bg-blue-50"
              >
                Preview / Print PDF
              </button>
            </form>
          </div>
        </div>
      </div>
    </div>
  );
}

export default function Reports() {
  return (
    <Suspense>
      <AdminContent />
    </Suspense>
  );
}
