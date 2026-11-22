"use client";

import { Ellipsis } from "lucide-react";
import { useState } from "react";

export function RowActions(
    {
        viewCallback,
        editCallback,
        deleteCallback
    } : {
        viewCallback: (e: any) => void,
        editCallback: (e: any) => void,
        deleteCallback: (e: any) => void
    }
) {
    const [open, setOpen] = useState(false);

    return (
        <div className="relative justify-center items-center">
            <button
                onClick={(e) => {
                    e.stopPropagation();
                    setOpen(open => !open);
                }}
                className="h-full rounded p-1 hover:bg-gray-200"
            >
                <Ellipsis className="h-full"/>
            </button>

            {open && (
                <div
                    role="menu"
                    className="absolute z-10 divide-y-2 divide-black/20 rounded-md border border-black/10 bg-white py-1 shadow-lg"
                >
                    <button className="block w-full px-4 py-2 text-left text-sm hover:bg-gray-100"
                    onClick={viewCallback}>
                        View
                    </button>
                    <button className="block w-full px-4 py-2 text-left text-sm hover:bg-gray-100"
                    onClick={editCallback}>
                        Edit
                    </button>
                    <button className="block w-full px-4 py-2 text-left text-sm text-red-600 hover:bg-red-50"
                    onClick={deleteCallback}>
                        Delete
                    </button>
                </div>
            )}
        </div>
    );
}