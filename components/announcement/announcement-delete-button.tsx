"use client";

import { useTransition } from "react";
import { deleteAnnouncementAction } from "@/lib/actions/announcements";
import { Trash } from "lucide-react";
import { MouseEvent } from "react";

export default function DeleteAnnouncementButton({ id }: { id: number }) {
    const [pending, startTransition] = useTransition();

    function handleClick(e: MouseEvent<HTMLButtonElement>) {
        e.stopPropagation();
        if (!confirm("Delete this announcement? This cannot be undone.")) return;

        const formData = new FormData();
        formData.set("announcement_id", String(id));

        startTransition(async () => {
            await deleteAnnouncementAction(formData);
        });
    }

    return (
        <button
            type="button"
            onClick={(e) => handleClick(e)}
            disabled={pending}
            className="text-xs font-medium text-red-600 hover:underline disabled:opacity-50"
        >
            {pending ? "Deleting…" : <Trash />}
        </button>
    );
}