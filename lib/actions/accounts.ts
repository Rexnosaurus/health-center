"use server";

import { requireAdmin } from "@/lib/utils/ProfileCache";
import { createClient } from "@/lib/supabase/server";
import { createAdminClient } from "@/lib/supabase/admin";

export type ActionResult = { ok: true } | { ok: false; error: string };

// Keep in sync with the public.user_role enum
const ROLES = ["admin", "midwife", "bhw"] as const;
type Role = (typeof ROLES)[number];

// ~100 years: Supabase has no permanent ban, so this is the usual "forever"
const BAN_FOREVER = "876000h";

const ok: ActionResult = { ok: true };
const fail = (error: string): ActionResult => ({ ok: false, error });

const isRole = (v: unknown): v is Role => ROLES.includes(v as Role);
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

async function currentUserId() {
  const supabase = await createClient();
  const { data } = await supabase.auth.getUser();
  return data.user?.id ?? null;
}

async function activeAdminCount(admin: ReturnType<typeof createAdminClient>) {
  const { count } = await admin
    .from("users")
    .select("id", { count: "exact", head: true })
    .eq("role", "admin")
    .eq("is_active", true);
  return count ?? 0;
}

// ---------------------------------------------------------------------
// Create: invites the user by email (they set their own password), then
// writes their profile row.
// ---------------------------------------------------------------------
export async function createAccount(input: {
  fullName: string;
  email: string;
  role: string;
  isActive: boolean;
}): Promise<ActionResult> {
  await requireAdmin();

  const fullName = input.fullName.trim();
  const email = input.email.trim().toLowerCase();

  if (!fullName) return fail("Full name is required.");
  if (!EMAIL_RE.test(email)) return fail("Enter a valid email address.");
  if (!isRole(input.role)) return fail("Select a role.");

  const admin = createAdminClient();

  const { data, error } = await admin.auth.admin.inviteUserByEmail(email, {
    data: { full_name: fullName },
  });

  if (error || !data.user) {
  const msg = (error?.message ?? "").toLowerCase();
  if (msg.includes("already")) return fail("An account with this email already exists.");
  if (msg.includes("rate limit")) return fail("Too many emails sent. Try again later.");
  if (msg.includes("sending")) return fail("The invitation email couldn't be sent. Check the email (SMTP) settings.");
  return fail(error?.message || "Couldn't create the account.");
}

  const id = data.user.id;

  // Works whether or not you have a trigger that already created the row.
  const { error: profileError } = await admin.from("users").upsert(
    { id, full_name: fullName, role: input.role, is_active: input.isActive },
    { onConflict: "id" },
  );

  if (profileError) {
    // don't leave a login with no profile behind
    await admin.auth.admin.deleteUser(id);
    return fail("Couldn't save the account profile. Nothing was created.");
  }

  if (!input.isActive) {
    await admin.auth.admin.updateUserById(id, { ban_duration: BAN_FOREVER });
  }

  return ok;
}

// ---------------------------------------------------------------------
// Update: any of name / role / active. Guards against locking yourself out
// or removing the last active admin.
// ---------------------------------------------------------------------
async function applyChange(input: {
  id: string;
  fullName?: string;
  role?: string;
  isActive?: boolean;
}): Promise<ActionResult> {
  await requireAdmin();

  const admin = createAdminClient();
  const me = await currentUserId();

  const { data: target, error: targetError } = await admin
    .from("users")
    .select("id, full_name, role, is_active")
    .eq("id", input.id)
    .maybeSingle();

  if (targetError || !target) return fail("Account not found.");

  const nextName = input.fullName === undefined ? target.full_name : input.fullName.trim();
  const nextRole = input.role === undefined ? target.role : input.role;
  const nextActive = input.isActive === undefined ? target.is_active : input.isActive;

  if (!nextName) return fail("Full name is required.");
  if (!isRole(nextRole)) return fail("Select a valid role.");

  const losesAdmin =
    target.role === "admin" &&
    target.is_active &&
    (nextRole !== "admin" || !nextActive);

  if (losesAdmin) {
    if (input.id === me) {
      return fail("You can't deactivate or demote your own account.");
    }
    if ((await activeAdminCount(admin)) <= 1) {
      return fail("At least one active administrator is required.");
    }
  }

  const { error: updateError } = await admin
    .from("users")
    .update({
      full_name: nextName,
      role: nextRole,
      is_active: nextActive,
      updated_at: new Date().toISOString(),
    })
    .eq("id", input.id);

  if (updateError) return fail("Couldn't update the account.");

  // Keep the login itself in step: an inactive user must not be able to sign in.
  if (nextActive !== target.is_active) {
    const { error: banError } = await admin.auth.admin.updateUserById(input.id, {
      ban_duration: nextActive ? "none" : BAN_FOREVER,
    });

    if (banError) {
      await admin.from("users").update({ is_active: target.is_active }).eq("id", input.id);
      return fail("Couldn't change the sign-in status. Nothing was changed.");
    }
  }

  return ok;
}

export async function updateAccount(input: {
  id: string;
  fullName: string;
  role: string;
  isActive: boolean;
}): Promise<ActionResult> {
  return applyChange(input);
}

export async function setAccountActive(id: string, isActive: boolean): Promise<ActionResult> {
  return applyChange({ id, isActive });
}

// ---------------------------------------------------------------------
// Password reset email
// ---------------------------------------------------------------------
export async function sendPasswordReset(id: string): Promise<ActionResult> {
  await requireAdmin();

  const admin = createAdminClient();
  const { data, error } = await admin.auth.admin.getUserById(id);

  if (error || !data.user?.email) return fail("Account not found.");

  const { error: resetError } = await admin.auth.resetPasswordForEmail(data.user.email);
  if (resetError) return fail(resetError.message || "Couldn't send the reset email.");

  return ok;
}
