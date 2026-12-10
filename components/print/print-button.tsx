"use client";

import { useEffect, useRef } from "react";
import { useRouter } from "next/navigation"; // Import this

export default function PrintButton({ auto = true }: { auto?: boolean }) {
  const fired = useRef(false);
  const router = useRouter();

  useEffect(() => {
    if (!auto || fired.current) return;
    fired.current = true;
    const t = setTimeout(() => window.print(), 300);
    return () => clearTimeout(t);
  }, [auto]);

  return (
    <div style={{ display: "flex", gap: "10px" }}>
      <button
        onClick={() => window.print()}
        style={{ padding: "6px 14px", fontWeight: 600, cursor: "pointer" }}
      >
        Print / Save as Horizontal PDF
      </button>

      <button
        onClick={() => router.push("/monthly-report")}
        style={{ padding: "6px 14px", fontWeight: 600, cursor: "pointer" }}
      >
        Back
      </button>
    </div>
  );
}