"use client";

import { EllipsisVertical, MoreVertical } from "lucide-react";
import { useState } from "react";
import Modal from "../shared/Modal";
import LineSeparator from "../layout/LineSeparator";
import { twMerge } from "tailwind-merge";
import DatabaseInterface from "@/lib/utils/db/DatabaseInterface";
import SupabaseDB from "@/lib/utils/db/SupabaseDB";
// Browser client: the server client cannot be used inside a "use client" component.
// Adjust this path to wherever your client-side createClient lives.
import { createClient } from "@/lib/supabase/client";

const DELETE_BTN_STYLE = `w-full rounded-lg border-2 border-gray-400 py-2`;

// Soft delete: sets deleted_at to the current timestamp (timestamptz)
async function handleArchive(
    table: string,
    idColumn: string,
    id: unknown
): Promise<void> {
    const db: DatabaseInterface = new SupabaseDB(createClient());
    const { error } = await db.delete(table, idColumn, id, "archive");

    if (error) {
        throw error;
    }
}

export function RowActions(
    {
        table,
        idColumn = "id",
        rowId,
        viewCallback,
        editCallback,
        deleteCallback
    } : {
        table: string,
        idColumn?: string,
        rowId: unknown,
        viewCallback: (e: any) => void,
        editCallback: (e: any) => void,
        // Called after the row has been archived successfully
        deleteCallback?: () => void
    }
) {
    const [open, setOpen] = useState(false);
    const [deleteWindowOpen, setDeteleWindowOpen] = useState(false);
    const [archiving, setArchiving] = useState(false);
    const [errorMessage, setErrorMessage] = useState<string | null>(null);

    const closeDeleteWindow = () => {
        if (archiving) return;
        setErrorMessage(null);
        setDeteleWindowOpen(false);
    };

    const confirmArchive = async () => {
        setArchiving(true);
        setErrorMessage(null);

        try {
            await handleArchive(table, idColumn, rowId);
            setDeteleWindowOpen(false);
            deleteCallback?.();
        } catch (err) {
            const message =
                err && typeof err === "object" && "message" in err
                    ? String((err as { message: unknown }).message)
                    : "Something went wrong while deleting this entry.";
            setErrorMessage(message);
        } finally {
            setArchiving(false);
        }
    };

    return (
        <div className="justify-center items-center">
            <button
                onClick={(e) => {
                    e.stopPropagation();
                    setOpen(open => !open);
                }}
                className="flex h-8 w-8 items-center justify-center rounded-lg border border-slate-200 bg-white text-gray-600 hover:bg-slate-50 disabled:opacity-50"
            >
                <MoreVertical className="h-4 w-4"/>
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
                    }}>
                        Delete
                    </button>
                </div>
            )}

            {/* Delete confirmation */}

            <Modal
            state={deleteWindowOpen}
            stateSetter={setDeteleWindowOpen}
            modalWindowClassName={`min-w-[35%] justify-start items-start`}>
                <div className={`flex flex-col w-full`}>
                    <header>
                        <h1 className="text-2xl font-semibold select-none">
                            Confirm Entry Deletion
                        </h1>
                    </header>

                    <LineSeparator />

                    <div className="flex flex-row text-center text-gray-700 select-none gap-1 w-full">
                        <p>This entry will be removed from the list.</p>
                    </div>

                    {errorMessage && (
                        <p className="mt-3 text-sm text-red-600">{errorMessage}</p>
                    )}

                    <div className={`flex flex-row mt-8 w-full gap-3`}>
                        <button
                            type="button"
                            disabled={archiving}
                            onClick={(e) => {
                                e.stopPropagation();
                                closeDeleteWindow();
                            }}
                            className={twMerge(DELETE_BTN_STYLE, `hover:border-black disabled:opacity-50`)}>
                            Cancel
                        </button>

                        <button
                            type="button"
                            disabled={archiving}
                            onClick={(e) => {
                                e.stopPropagation();
                                confirmArchive();
                            }}
                            className={twMerge(DELETE_BTN_STYLE, `bg-red-400 hover:bg-red-500 border-red-400 hover:border-red-900 disabled:opacity-50`)}>
                            {archiving ? "Deleting..." : "Confirm"}
                        </button>
                    </div>
                </div>
            </Modal>
        </div>
    );
}