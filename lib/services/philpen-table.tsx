import { Edit, EllipsisVertical } from "lucide-react";
import type { PhilpenRow } from "./record-search";

const dateFormat = new Intl.DateTimeFormat("en-PH", {
  dateStyle: "medium",
  timeZone: "Asia/Manila",
});

function formatDate(iso: string | null) {
  return iso ? dateFormat.format(new Date(`${iso}T00:00:00+08:00`)) : "—";
}

export default function PhilpenTable({
  rows,
  loading,
  startNo,
}: {
  rows: PhilpenRow[];
  loading: boolean;
  startNo: number;
}) {
  if (!loading && rows.length === 0) {
    return <p className="py-6 text-sm text-gray-500">No records found.</p>;
  }

  return (
    <div className={`overflow-x-auto ${loading ? "opacity-60" : ""}`}>
      <table className="w-full text-left text-sm">
        <thead className="text-xs uppercase text-gray-500">
          <tr>
            <th className="px-2 py-2 font-medium">No.</th>
            <th className="px-2 py-2 font-medium">Assessed</th>
            <th className="px-2 py-2 font-medium">Name</th>
            <th className="px-2 py-2 font-medium">Risk Factors</th>
            <th className="px-2 py-2 font-medium">BMI</th>
          </tr>
        </thead>
        <tbody>
          {rows.map((r, i) => (
            <tr key={r.id} className="border-t align-top">
              <td className="px-2 py-2">{startNo + i}</td>
              <td className="whitespace-nowrap px-2 py-2">
                {formatDate(r.assessmentDate)}
              </td>
              <td className="px-2 py-2">
                <div className="font-medium">{r.name}</div>
                <div className="text-xs text-gray-500">{r.address}</div>
              </td>
              <td className="px-2 py-2 max-w-[280px] truncate">
                {r.riskFactors || "—"}
              </td>
              <td className="whitespace-nowrap px-2 py-2">{r.bmi ?? "—"}</td>
              <td>
                <button>
                  <EllipsisVertical className="stroke-1 text-gray-100" />
                </button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
