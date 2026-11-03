"use client";

import { LucideSquarePen } from "lucide-react";
import { useState } from "react";

export function RowActions() {
    const [open, setOpen] = useState(false);

    return (
        <div className="relative">
            <button
                onClick={() => setOpen((o) => !o)}
                className="rounded p-1 hover:bg-gray-200"
            >
                <LucideSquarePen />
            </button>

            {open && (
                <div
                    role="menu"
                    className="absolute z-10 divide-y-2 divide-black/20 rounded-md border border-black/10 bg-white py-1 shadow-lg"
                >
                    <button className="block w-full px-4 py-2 text-left text-sm hover:bg-gray-100"
                    >View
                    </button>
                    <button className="block w-full px-4 py-2 text-left text-sm hover:bg-gray-100">
                        Edit
                    </button>
                    <button className="block w-full px-4 py-2 text-left text-sm text-red-600 hover:bg-red-50">
                        Delete
                    </button>
                </div>
            )}
        </div>
    );
}