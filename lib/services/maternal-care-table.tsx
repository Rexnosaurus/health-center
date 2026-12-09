"use client";

import type { MaternalRow } from "@/lib/services/record-search";
import { RowActions } from "@/components/table/row-actions";
import { useState } from "react";

const dateFormat = new Intl.DateTimeFormat("en-PH", {
  dateStyle: "medium",
  timeZone: "Asia/Manila",
});

function formatDate(iso: string | null) {
  return iso ? dateFormat.format(new Date(`${iso}T00:00:00+08:00`)) : "—";
}

const STATUS_STYLE: Record<string, string> = {
  active: "bg-blue-100 text-blue-800",
  delivered: "bg-green-100 text-green-800",
  closed: "bg-gray-200 text-gray-700",
};

export default function MaternalTable({
  rows,
  loading,
  startNo,
  onArchived,
}: {
  rows: MaternalRow[];
  loading: boolean;
  startNo: number;
  // Optional: let the parent refetch / update its totals after an archive
  onArchived?: () => void;
}) {
  // Ids archived in this session, hidden immediately without waiting for a refetch
  const [archivedIds, setArchivedIds] = useState<Set<MaternalRow["id"]>>(
    new Set(),
  );

  const visibleRows = rows.filter((r) => !archivedIds.has(r.id));

  if (!loading && visibleRows.length === 0) {
    return <p className="py-6 text-sm text-gray-500">No records found.</p>;
  }

  return (
    <div className={`overflow-x-auto ${loading ? "opacity-60" : ""}`}>
      <table className="w-full text-left text-sm">
        <thead className="text-xs uppercase text-gray-500">
          <tr>
            <th className="px-2 py-2 font-medium">No.</th>
            <th className="px-2 py-2 font-medium">Registered</th>
            <th className="px-2 py-2 font-medium">Name</th>
            <th className="px-2 py-2 font-medium">Age</th>
            <th className="px-2 py-2 font-medium">LMP</th>
            <th className="px-2 py-2 font-medium">G-P</th>
            <th className="px-2 py-2 font-medium">EDD</th>
            <th className="px-2 py-2 font-medium">Delivered</th>
            <th className="px-2 py-2 font-medium">Prenatal</th>
            <th className="px-2 py-2 font-medium">Postpartum</th>
            <th className="px-2 py-2 font-medium">Status</th>
            <th className="px-2 py-2" />
          </tr>
        </thead>
        <tbody>
          {visibleRows.map((r, i) => (
            <tr key={r.id} className="border-t align-top">
              <td className="px-2 py-2">{startNo + i}</td>
              <td className="whitespace-nowrap px-2 py-2">
                {formatDate(r.dateRegistered)}
              </td>
              <td className="px-2 py-2">
                <div className="font-medium">{r.name}</div>
                <div className="text-xs text-gray-500">{r.address}</div>
              </td>
              <td className="whitespace-nowrap px-2 py-2">
                {r.age}
                {r.ageGroup ? ` (${r.ageGroup})` : ""}
              </td>
              <td className="whitespace-nowrap px-2 py-2">
                {formatDate(r.lmp)}
              </td>
              <td className="whitespace-nowrap px-2 py-2">
                {r.gravida ?? "—"}-{r.parity ?? "—"}
              </td>
              <td className="whitespace-nowrap px-2 py-2">
                {formatDate(r.edd)}
              </td>
              <td className="whitespace-nowrap px-2 py-2">
                {formatDate(r.dateDelivered)}
              </td>
              <td className="whitespace-nowrap px-2 py-2">{r.ancVisits} / 8</td>
              <td className="whitespace-nowrap px-2 py-2">{r.pncVisits} / 4</td>
              <td className="px-2 py-2">
                <span
                  className={`rounded px-2 py-0.5 text-xs font-medium ${STATUS_STYLE[r.status] ?? "bg-gray-100"}`}
                >
                  {r.status}
                </span>
              </td>
              <td>
                <RowActions
                  table="maternal_care"
                  idColumn="maternal_care_id"
                  rowId={r.id}
                  viewCallback={() => {
                    window.location.href = `/maternal-care/view/${r.id}`;
                  }}
                  editCallback={() => {
                    window.location.href = `/maternal-care/edit/${r.id}`;
                  }}
                  deleteCallback={() => {
                    setArchivedIds((prev) => new Set(prev).add(r.id));
                    onArchived?.();
                  }}
                />
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}