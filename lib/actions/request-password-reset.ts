"use server";

import { createAdminClient } from "@/lib/supabase/admin";

export type RequestResetResult = { ok: true } | { ok: false; error: string };

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export async function requestPasswordReset(rawEmail: string): Promise<RequestResetResult> {
  const email = (rawEmail ?? "").trim().toLowerCase();

  if (email.length > 254 || !EMAIL_RE.test(email)) {
    return { ok: false, error: "Please enter a valid email address." };
  }

  const { error } = await createAdminClient().rpc("request_password_reset", {
    p_email: email,
  });

  if (error) {
    console.error("request_password_reset failed:", error.message);
    return { ok: false, error: "Something went wrong. Please try again." };
  }

  return { ok: true };
}
