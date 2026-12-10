import { notFound, redirect } from "next/navigation";
import { getProfile } from "@/lib/utils/ProfileCache";
import { getMaternalReportRows } from "@/lib/services/maternal-report";
import { buildMaternalReportHtml } from "@/lib/reports/maternal-report-xlsx";
import PrintButton from "@/components/print/print-button";

export const instant = false;

export default async function MaternalPrintPage({
  searchParams,
}: {
  searchParams: Promise<{ month?: string }>;
}) {
  const profile = await getProfile();
  if (!profile) redirect("/login");
  if (!profile.is_active || profile.role !== "admin") notFound();

  const { month = "" } = await searchParams;
  if (!/^\d{4}-(0[1-9]|1[0-2])$/.test(month)) {
    return <p>Invalid month. Use YYYY-MM.</p>;
  }

  const rows = await getMaternalReportRows(month);
  const label = new Date(`${month}-01T12:00:00Z`).toLocaleDateString("en-PH", {
    month: "long",
    year: "numeric",
    timeZone: "Asia/Manila",
  });

  const tableHtml = await buildMaternalReportHtml(rows, label);

  return (
    <div className="print-wrapper">
      <style>{`
        @page {
          size: A4 landscape;
          margin: 8mm;
        }
        body {
          margin: 0;
          font-family: Arial, sans-serif;
          background: #fff;
        }
        .print-wrapper table {
          width: 100%;
          border-collapse: collapse;
          font-size: 9.5px;
          line-height: 1.2;
        }
        .toolbar {
          padding: 12px;
          background: #f3f4f6;
          border-bottom: 1px solid #d1d5db;
          display: flex;
          gap: 10px;
        }
        @media print {
          .toolbar { display: none !important; }
        }
      `}</style>

      <div className="toolbar">
        <PrintButton />
      </div>

      <div dangerouslySetInnerHTML={{ __html: tableHtml }} />
    </div>
  );
}
