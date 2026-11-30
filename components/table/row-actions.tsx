"use client";

import { Ellipsis, EllipsisVertical } from "lucide-react";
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
    const [deleteWindowOpen, setDeteleWindowOpen] = useState(false);

    return (
        <div className="justify-center items-center">
            <button
                onClick={(e) => {
                    e.stopPropagation();
                    setOpen(open => !open);
                }}
                className="h-full rounded p-1 hover:bg-gray-200"
            >
                <EllipsisVertical className="h-full stroke-1 text-gray-500"/>
            </button>

            {open && (
                <div
                    role="menu"
                    className="absolute right-16 z-10 divide-y-2 divide-black/20 rounded-md border border-black/20 bg-white py-1 shadow-lg"
                >
                    <button className="block w-full px-4 py-2 text-left text-sm hover:bg-gray-100"
                    onClick={(e) => {
                        e.stopPropagation();
                        viewCallback(e);
                        }}>
                        View
                    </button>
                    <button className="block w-full px-4 py-2 text-left text-sm hover:bg-gray-100"
                    onClick={(e) => {
                        e.stopPropagation();
                        editCallback(e);
                        }}>
                        Edit
                    </button>
                    <button className="block w-full px-4 py-2 text-left text-sm text-red-600 hover:bg-red-50"
                    onClick={(e) => {
                        e.stopPropagation();
                        setOpen(false);
                        setDeteleWindowOpen(true);
                        deleteCallback(e);
                    }}>
                        Delete
                    </button>
                </div>
            )}

            {/* Delete confirmation */}
            <div className={`absolute left-0 top-0 flex items-center justify-center bg-black/50 w-screen h-screen ${deleteWindowOpen ? "visible opacity-100" : "invisible opacity-0"}
            transition-opacity duration-150 ease-out`}
            onClick={(e) => {
                setDeteleWindowOpen(false);
                e.stopPropagation();
            }}>
                <div className={`grid grid-rows-[auto_1fr_1fr_1.5fr] grid-cols-1 place-items-center w-fit max-w-lg h-fit bg-gray-100 rounded-3xl px-9 py-6 mx-4
                ${deleteWindowOpen ? "visible opacity-100 scale-100" : "invisible opacity-0 scale-90"} transition-transform duration-200 ease-in-out`}
                onClick={(e) => e.stopPropagation()}>
                    <header>
                        <h1 className="text-2xl text-center font-semibold select-none">
                            Weh nga dedelete mo??
                        </h1>
                    </header>
                    <span className="text-center text-gray-700 px-2 select-none">
                        <p>This action in</p> 
                        <p className="text-red-500 underline">NOT REVERSIBLE</p>
                    </span>
                </div>
            </div>
        </div>
    );
}