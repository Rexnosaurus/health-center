"use client";

import type { PhilpenRow } from "./record-search";
import { RowActions } from "@/components/table/row-actions";
import { useState } from "react";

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
  onArchived,
}: {
  rows: PhilpenRow[];
  loading: boolean;
  startNo: number;
  onArchived?: () => void;
}) {
  const [archivedIds, setArchivedIds] = useState<Set<PhilpenRow["id"]>>(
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
            <th className="px-2 py-2 font-medium">Assessed</th>
            <th className="px-2 py-2 font-medium">Name</th>
            <th className="px-2 py-2 font-medium">Risk Factors</th>
            <th className="px-2 py-2 font-medium">BMI</th>
            <th className="px-2 py-2" />
          </tr>
        </thead>
        <tbody>
          {visibleRows.map((r, i) => (
            <tr key={r.id} className="border-t align-top">
              <td className="px-2 py-2" onClick={(e) => e.stopPropagation()}>
                {startNo + i}
              </td>
              <td
                className="whitespace-nowrap px-2 py-2 w-fit"
                onClick={(e) => e.stopPropagation()}
              >
                {formatDate(r.assessmentDate)}
              </td>
              <td className="px-2 py-2" onClick={(e) => e.stopPropagation()}>
                <div className="font-medium">{r.name}</div>
                <div className="text-xs text-gray-500">{r.address}</div>
              </td>
              <td
                className="px-2 py-2 w-fit max-w-[280px] truncate"
                onClick={(e) => e.stopPropagation()}
              >
                {r.riskFactors || "—"}
              </td>
              <td
                className="whitespace-nowrap px-2 py-2"
                onClick={(e) => e.stopPropagation()}
              >
                {r.bmi ?? "—"}
              </td>
              <td className="visible">
                <RowActions
                  table="risk_assessments"
                  idColumn="assessment_id"
                  rowId={r.id}
                  viewCallback={() => {
                    window.location.href = `/philpen/view/${r.id}`;
                  }}
                  editCallback={() => {
                    window.location.href = `/philpen/edit/${r.id}`;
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
