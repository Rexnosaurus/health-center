import type { PatientRow } from "./record-search";
import { EllipsisVertical } from "lucide-react";
const dateFormat = new Intl.DateTimeFormat("en-PH", {
  dateStyle: "medium",
  timeZone: "Asia/Manila",
});

function formatDate(iso: string | null) {
  return iso ? dateFormat.format(new Date(`${iso}T00:00:00+08:00`)) : "—";
}

export default function PatientTable({
  rows,
  loading,
  startNo,
}: {
  rows: PatientRow[];
  loading: boolean;
  startNo: number;
}) {
  if (!loading && rows.length === 0) {
    return <p className="py-6 text-sm text-gray-500">No patients found.</p>;
  }

  return (
    <div className={`overflow-x-auto ${loading ? "opacity-60" : ""}`}>
      <table className="w-full text-left text-sm">
        <thead className="text-xs uppercase text-gray-500">
          <tr>
            <th className="px-2 py-2 font-medium">No.</th>
            <th className="px-2 py-2 font-medium">Name</th>
            <th className="px-2 py-2 font-medium">Age</th>
            <th className="px-2 py-2 font-medium">Sex</th>
            <th className="px-2 py-2 font-medium">Contact</th>
            <th className="px-2 py-2 font-medium">Registered</th>
          </tr>
        </thead>
        <tbody>
          {rows.map((r, i) => (
            <tr key={r.id} className="border-t align-top">
              <td className="px-2 py-2">{startNo + i}</td>
              <td className="px-2 py-2">
                <div className="font-medium">{r.name}</div>
                <div className="text-xs text-gray-500">{r.address}</div>
              </td>
              <td className="whitespace-nowrap px-2 py-2">{r.age}</td>
              <td className="whitespace-nowrap px-2 py-2 capitalize">
                {r.sex}
              </td>
              <td className="whitespace-nowrap px-2 py-2">{r.contactNumber}</td>
              <td className="whitespace-nowrap px-2 py-2">
                {formatDate(r.dateRegistered)}
              </td>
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
