// lib/actions/announcements.ts
"use server";
import { revalidatePath } from "next/cache";
import {
    createAnnouncement,
    deleteAnnouncement,
    type AnnouncementType,
} from "@/lib/services/announcements";

export interface AnnouncementFormState {
    ok: boolean;
    error?: string;
}

const TYPES: AnnouncementType[] = ["general", "advisory", "reminder"];

// datetime-local has no timezone; treat input as Manila time
function toIso(value: FormDataEntryValue | null): string | null {
    const v = String(value ?? "").trim();
    if (!v) return null;
    const d = new Date(`${v}:00+08:00`);
    return isNaN(d.getTime()) ? null : d.toISOString();
}

function revalidateAnnouncements() {
    revalidatePath("/dashboard");
    revalidatePath("/system-tools/announcements");
}

// CREATE
export async function createAnnouncementAction(
    _prev: AnnouncementFormState,
    formData: FormData,
): Promise<AnnouncementFormState> {
    const title = String(formData.get("title") ?? "").trim();
    const content = String(formData.get("content") ?? "").trim();
    const type = String(formData.get("announcement_type") ?? "general") as AnnouncementType;
    const publish = String(formData.get("publish") ?? "now");
    const startsAt = toIso(formData.get("starts_at"));
    const endsAt = toIso(formData.get("ends_at"));

    if (!title || title.length > 120)
        return { ok: false, error: "Title is required (max 120 characters)." };
    if (!content || content.length > 2000)
        return { ok: false, error: "Content is required (max 2000 characters)." };
    if (!TYPES.includes(type)) return { ok: false, error: "Invalid type." };
    if (startsAt && endsAt && endsAt <= startsAt)
        return { ok: false, error: "End must be after start." };

    let publishedAt: string;
    if (publish === "schedule") {
        const scheduled = toIso(formData.get("published_at"));
        if (!scheduled) return { ok: false, error: "Pick a publish date and time." };
        publishedAt = scheduled;
    } else {
        publishedAt = new Date().toISOString();
    }

    // admin check goes here; RLS is the real enforcement

    const ok = await createAnnouncement({ title, content, type, startsAt, endsAt, publishedAt });
    if (!ok) return { ok: false, error: "Could not save. You may not have permission." };

    revalidateAnnouncements();
    return { ok: true };
}

// DELETE
export async function deleteAnnouncementAction(formData: FormData): Promise<void> {
    const id = Number(formData.get("announcement_id"));
    if (!Number.isInteger(id) || id <= 0) return;

 
    const ok = await deleteAnnouncement(id);
    if (!ok) return;

    revalidateAnnouncements();
}