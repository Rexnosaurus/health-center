"use client";

import type { PatientRow } from "./record-search";
import { RowActions } from "@/components/table/row-actions";
import { useState } from "react";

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
  onArchived,
  
}: {
  rows: PatientRow[];
  loading: boolean;
  startNo: number;
  onArchived?: () => void;
}) {
  const [archivedIds, setArchivedIds] = useState<Set<PatientRow["id"]>>(
    new Set(),
  );

  const visibleRows = rows.filter((r) => !archivedIds.has(r.id));

  if (!loading && visibleRows.length === 0) {
    return <p className="py-6 text-sm text-gray-500">No patients found.</p>;
  }

  return (
    <div
      className={`rounded-lg overflow-hidden ${loading ? "opacity-60" : ""}`}
    >
      <div className="overflow-x-auto">
        <table className="w-full text-left text-sm">
          <thead className="text-xs uppercase text-gray-500">
            <tr>
              <th className="px-2 py-2 font-medium">No.</th>
              <th className="px-2 py-2 font-medium">Name</th>
              <th className="px-2 py-2 font-medium">Age</th>
              <th className="px-2 py-2 font-medium">Sex</th>
              <th className="px-2 py-2 font-medium">Contact</th>
              <th className="px-2 py-2 font-medium">Registered</th>
              <th className="px-2 py-2" />
            </tr>
          </thead>
          <tbody>
            {visibleRows.map((r, i) => (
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
                <td className="whitespace-nowrap px-2 py-2">
                  {r.contactNumber}
                </td>
                <td className="whitespace-nowrap px-2 py-2">
                  {formatDate(r.dateRegistered)}
                </td>
                <td>
                  <RowActions
                    table="patients"
                    idColumn="patient_id"
                    rowId={r.id}
                    
                    viewCallback={() => {
                      window.location.href = `/patients/view/${r.id}`;
                    }}
                    editCallback={() => {
                      window.location.href = `/patients/edit/${r.id}`;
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
    </div>
  );
}
