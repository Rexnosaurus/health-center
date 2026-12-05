"use server";

import { createClient } from "@/lib/supabase/server";
import { createAdminClient } from "@/lib/supabase/admin";
import { sendPasswordReset, type ActionResult } from "@/lib/actions/accounts";

export type AnnouncementPreview = {
  id: number;
  title: string;
  content: string;
  announcementType: string;
  startsAt: string | null;
  endsAt: string | null;
  publishedAt: string;
};

export type NotificationItem = {
  id: string;
  type: string; // "password_change_request" | "announcement"
  userId: string;
  message: string;
  createdAt: string;
  /** closed = handled (password requests) or read (announcements) */
  handled: boolean;
  /** only set for type === "announcement" */
  announcement: AnnouncementPreview | null;
};

type Viewer = { id: string; role: string };

const ok: ActionResult = { ok: true };
const fail = (error: string) => ({ ok: false as const, error });

const LIST_LIMIT = 20;

const ANNOUNCEMENT_SELECT =
  "id, type, user_id, message, created_at, read_at, announcement_id, " +
  "announcements ( announcement_id, title, content, announcement_type, starts_at, ends_at, published_at )";

/**
 * The signed-in user if their account is ACTIVE, otherwise null.
 * Every action below starts here, because these actions use the admin
 * client (which bypasses RLS): the checks in this file ARE the security.
 */
async function activeViewer(): Promise<Viewer | null> {
  const supabase = await createClient();
  const { data } = await supabase.auth.getUser();
  const id = data.user?.id;
  if (!id) return null;

  const { data: row } = await createAdminClient()
    .from("users")
    .select("role, is_active")
    .eq("id", id)
    .maybeSingle();

  return row?.is_active ? { id, role: row.role as string } : null;
}

// Open items first, then the most recent closed ones.
//  - everyone: their OWN announcement notifications
//  - admins also: all password change requests
export async function listNotifications(): Promise<{
  items: NotificationItem[];
  pending: number;
}> {
  const viewer = await activeViewer();
  if (!viewer) return { items: [], pending: 0 };

  const admin = createAdminClient();
  const isAdmin = viewer.role === "admin";

  const [mine, unreadMine, requests, openRequests] = await Promise.all([
    admin
      .from("notifications")
      .select(ANNOUNCEMENT_SELECT)
      .eq("type", "announcement")
      .eq("user_id", viewer.id)
      .order("read_at", { ascending: false, nullsFirst: true })
      .order("created_at", { ascending: false })
      .limit(LIST_LIMIT),
    admin
      .from("notifications")
      .select("id", { count: "exact", head: true })
      .eq("type", "announcement")
      .eq("user_id", viewer.id)
      .is("read_at", null),
    isAdmin
      ? admin
          .from("notifications")
          .select("id, type, user_id, message, created_at, handled_at")
          .eq("type", "password_change_request")
          .order("handled_at", { ascending: false, nullsFirst: true })
          .order("created_at", { ascending: false })
          .limit(LIST_LIMIT)
      : Promise.resolve(null),
    isAdmin
      ? admin
          .from("notifications")
          .select("id", { count: "exact", head: true })
          .eq("type", "password_change_request")
          .is("handled_at", null)
      : Promise.resolve(null),
  ]);

  const now = Date.now();

  const announcementItems: NotificationItem[] = (mine.data ?? []).flatMap((r: any) => {
    const a = Array.isArray(r.announcements) ? r.announcements[0] : r.announcements;
    if (!a) return [];
    // expired but not yet cleaned up by the scheduled job
    if (a.ends_at && new Date(a.ends_at).getTime() <= now) return [];
    return [
      {
        id: r.id,
        type: r.type,
        userId: r.user_id,
        message: r.message,
        createdAt: r.created_at,
        handled: r.read_at !== null,
        announcement: {
          id: a.announcement_id,
          title: a.title,
          content: a.content,
          announcementType: a.announcement_type,
          startsAt: a.starts_at,
          endsAt: a.ends_at,
          publishedAt: a.published_at,
        },
      },
    ];
  });

  const requestItems: NotificationItem[] = (requests?.data ?? []).map((r: any) => ({
    id: r.id,
    type: r.type,
    userId: r.user_id,
    message: r.message,
    createdAt: r.created_at,
    handled: r.handled_at !== null,
    announcement: null,
  }));

  const items = [...requestItems, ...announcementItems]
    .sort(
      (a, b) =>
        Number(a.handled) - Number(b.handled) ||
        Date.parse(b.createdAt) - Date.parse(a.createdAt),
    )
    .slice(0, LIST_LIMIT);

  return {
    items,
    pending: (unreadMine.count ?? 0) + (openRequests?.count ?? 0),
  };
}

// Marks ONE of the caller's own announcement notifications as read.
export async function markNotificationRead(id: string): Promise<ActionResult> {
  const viewer = await activeViewer();
  if (!viewer) return fail("Please sign in again.");

  const { error } = await createAdminClient()
    .from("notifications")
    .update({ read_at: new Date().toISOString() })
    .eq("id", id)
    .eq("user_id", viewer.id) // never someone else's row
    .eq("type", "announcement")
    .is("read_at", null);

  if (error) return fail("Couldn't update the notification.");
  return ok;
}

// Marks ALL of the caller's own unread announcement notifications as read.
export async function markAllNotificationsRead(): Promise<ActionResult> {
  const viewer = await activeViewer();
  if (!viewer) return fail("Please sign in again.");

  const { error } = await createAdminClient()
    .from("notifications")
    .update({ read_at: new Date().toISOString() })
    .eq("user_id", viewer.id)
    .eq("type", "announcement")
    .is("read_at", null);

  if (error) return fail("Couldn't update the notifications.");
  return ok;
}

// Admin only, password change requests only.
// sendLink = true  -> email the user a password reset link, then mark handled
// sendLink = false -> just dismiss
export async function resolveNotification(id: string, sendLink: boolean): Promise<ActionResult> {
  const viewer = await activeViewer();
  if (!viewer || viewer.role !== "admin") return fail("Only administrators can do this.");

  const admin = createAdminClient();

  const { data: n } = await admin
    .from("notifications")
    .select("id, type, user_id, handled_at")
    .eq("id", id)
    .maybeSingle();

  if (!n) return fail("Notification not found.");
  if (n.type !== "password_change_request") {
    return fail("This notification can't be handled here.");
  }
  if (n.handled_at) return ok;

  if (sendLink) {
    const sent = await sendPasswordReset(n.user_id);
    if (!sent.ok) return sent; // leave it open so the admin can retry
  }

  const { error } = await admin
    .from("notifications")
    .update({ handled_at: new Date().toISOString(), handled_by: viewer.id })
    .eq("id", id)
    .is("handled_at", null);

  if (error) return fail("Couldn't update the notification.");
  return ok;
}
