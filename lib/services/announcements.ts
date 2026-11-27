import "server-only";
import { cache } from "react";
import { createClient } from "@/lib/supabase/server";
import SupabaseDB from "@/lib/utils/db/SupabaseDB";
import type DatabaseInterface from "@/lib/utils/db/DatabaseInterface";

export type AnnouncementType = "general" | "advisory" | "reminder";

interface AnnouncementRow {
  announcement_id: number;
  title: string;
  content: string;
  announcement_type: AnnouncementType;
  published_at: string;
  starts_at: string | null;
  ends_at: string | null;
}

export interface Announcement {
  id: number;
  title: string;
  content: string;
  type: AnnouncementType;
  publishedAt: Date;
  startsAt: Date | null;
  endsAt: Date | null;
}

export interface NewAnnouncement {
  title: string;
  content: string;
  type: AnnouncementType;
  startsAt?: string | null;
  endsAt?: string | null;
  publishedAt?: string | null; // null = draft
}

async function getDb(): Promise<DatabaseInterface> {
  return new SupabaseDB(await createClient());
}

export const getAnnouncements = cache(
  async (limit = 10): Promise<Announcement[]> => {
    const db = await getDb();
    const result = await db.select(
      "announcements",
      "announcement_id, title, content, announcement_type, published_at, starts_at, ends_at",
      [],
      { orderBy: { column: "published_at", ascending: false }, limit },
    );
    console.log("announcements result:", {
      status: result.status,
      error: result.error,
    });

    if (result.error) {
      console.error("getAnnouncements:", result.error);
      return [];
    }

    return ((result.data ?? []) as AnnouncementRow[]).map((r) => ({
      id: r.announcement_id,
      title: r.title,
      content: r.content,
      type: r.announcement_type,
      publishedAt: new Date(r.published_at),
      startsAt: r.starts_at ? new Date(r.starts_at) : null,
      endsAt: r.ends_at ? new Date(r.ends_at) : null,
    }));
  },
);

export async function createAnnouncement(
  input: NewAnnouncement,
): Promise<boolean> {
  const db = await getDb();
  const result = await db.insert("announcements", {
    title: input.title,
    content: input.content,
    announcement_type: input.type,
    starts_at: input.startsAt ?? null,
    ends_at: input.endsAt ?? null,
    published_at: input.publishedAt ?? null,
  });

  if (result.error) {
    console.error("createAnnouncement:", {
      message: (result.error as { message?: string }).message,
      code: (result.error as { code?: string }).code,
    });
    return false;
  }
  return true;
}

export async function deleteAnnouncement(id: number): Promise<boolean> {
    const db = await getDb();
    const result = await db.delete(
        "announcements",
        "announcement_id",
        id,
        "delete",
        { count: "exact" },
    );

    if (!result || result.error) {
        console.error("deleteAnnouncement:", {
            message: (result?.error as { message?: string } | undefined)?.message,
            code: (result?.error as { code?: string } | undefined)?.code,
        });
        return false;
    }

    // 0 rows means RLS blocked it or the row doesn't exist
    return ((result.count as number | null) ?? 0) > 0;
}