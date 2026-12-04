"use server";

import { createClient } from "@/lib/supabase/server";
import { createAdminClient } from "@/lib/supabase/admin";
import { sendPasswordReset, type ActionResult } from "@/lib/actions/accounts";

// Save as: lib/actions/notifications.ts

export type NotificationItem = {
  id: string;
  type: string;
  userId: string;
  message: string;
  createdAt: string;
  handled: boolean;
};

const ok: ActionResult = { ok: true };
const fail = (error: string) => ({ ok: false as const, error });

/** The signed-in user's id if they are an active admin, otherwise null. */
async function activeAdminId(): Promise<string | null> {
  const supabase = await createClient();
  const { data } = await supabase.auth.getUser();
  const id = data.user?.id;
  if (!id) return null;

  const { data: row } = await createAdminClient()
    .from("users")
    .select("role, is_active")
    .eq("id", id)
    .maybeSingle();

  return row?.role === "admin" && row.is_active ? id : null;
}

// Open items first, then the most recently handled ones.
export async function listNotifications(): Promise<{
  items: NotificationItem[];
  pending: number;
}> {
  if (!(await activeAdminId())) return { items: [], pending: 0 };

  const admin = createAdminClient();

  const [list, pending] = await Promise.all([
    admin
      .from("notifications")
      .select("id, type, user_id, message, created_at, handled_at")
      .order("handled_at", { ascending: false, nullsFirst: true })
      .order("created_at", { ascending: false })
      .limit(20),
    admin
      .from("notifications")
      .select("id", { count: "exact", head: true })
      .is("handled_at", null),
  ]);

  const items: NotificationItem[] = (list.data ?? []).map((r) => ({
    id: r.id,
    type: r.type,
    userId: r.user_id,
    message: r.message,
    createdAt: r.created_at,
    handled: r.handled_at !== null,
  }));

  return { items, pending: pending.count ?? 0 };
}

// sendLink = true  -> email the user a password reset link, then mark handled
// sendLink = false -> just dismiss
export async function resolveNotification(id: string, sendLink: boolean): Promise<ActionResult> {
  const adminId = await activeAdminId();
  if (!adminId) return fail("Only administrators can do this.");

  const admin = createAdminClient();

  const { data: n } = await admin
    .from("notifications")
    .select("id, type, user_id, handled_at")
    .eq("id", id)
    .maybeSingle();

  if (!n) return fail("Notification not found.");
  if (n.handled_at) return ok;

  if (sendLink) {
    if (n.type !== "password_change_request") {
      return fail("This notification has no reset link to send.");
    }
    const sent = await sendPasswordReset(n.user_id);
    if (!sent.ok) return sent; // leave it open so the admin can retry
  }

  const { error } = await admin
    .from("notifications")
    .update({ handled_at: new Date().toISOString(), handled_by: adminId })
    .eq("id", id)
    .is("handled_at", null);

  if (error) return fail("Couldn't update the notification.");
  return ok;
}
