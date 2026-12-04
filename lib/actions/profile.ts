"use server";

import { createClient } from "@/lib/supabase/server";
import { createAdminClient } from "@/lib/supabase/admin";

// Save as: lib/actions/profile.ts

export type ActionResult = { ok: true } | { ok: false; error: string };
export type UploadResult = { ok: true; url: string } | { ok: false; error: string };

const ok: ActionResult = { ok: true };
const fail = (error: string) => ({ ok: false as const, error });

const PHONE_RE = /^\+?[\d\s()-]{7,20}$/;
// Server actions accept ~1 MB by default. The browser sends a 512px JPEG
// (usually under 150 KB), so this limit is generous.
const MAX_AVATAR_BYTES = 800_000;

async function currentUserId() {
  const supabase = await createClient();
  const { data } = await supabase.auth.getUser();
  return data.user?.id ?? null;
}

// ---------------------------------------------------------------------
// Edit your own name, contact number and department.
// Email, role and status are not editable here.
// ---------------------------------------------------------------------
export async function updateMyProfile(input: {
  fullName: string;
  contactNumber: string;
  department: string;
}): Promise<ActionResult> {
  const id = await currentUserId();
  if (!id) return fail("Please sign in again.");

  const fullName = input.fullName.trim();
  const contactNumber = input.contactNumber.trim();
  const department = input.department.trim();

  if (!fullName) return fail("Full name is required.");
  if (fullName.length > 100) return fail("Full name is too long.");
  if (contactNumber && !PHONE_RE.test(contactNumber)) return fail("Enter a valid contact number.");
  if (department.length > 100) return fail("Department / office is too long.");

  const { error } = await createAdminClient()
    .from("users")
    .update({
      full_name: fullName,
      contact_number: contactNumber || null,
      department: department || null,
      updated_at: new Date().toISOString(),
    })
    .eq("id", id);

  if (error) return fail("Couldn't save your profile. Please try again.");
  return ok;
}

// ---------------------------------------------------------------------
// Profile photo -> private Supabase Storage bucket "avatars" at {user id}/{timestamp}.jpg
// ---------------------------------------------------------------------
export async function uploadAvatar(formData: FormData): Promise<UploadResult> {
  const id = await currentUserId();
  if (!id) return fail("Please sign in again.");

  const file = formData.get("file");
  if (!(file instanceof File) || file.size === 0) return fail("Choose an image to upload.");
  if (file.type !== "image/jpeg") return fail("Use a JPG, PNG or WebP image.");
  if (file.size > MAX_AVATAR_BYTES) return fail("That image is too large. Try a smaller one.");

  const admin = createAdminClient();

  const { data: current } = await admin
    .from("users")
    .select("avatar_url")
    .eq("id", id)
    .maybeSingle();
  const oldPath: string | null = current?.avatar_url ?? null;

  // New file name every time, so no cache can serve the previous photo.
  const path = `${id}/${Date.now()}.jpg`;

  const { error: uploadError } = await admin.storage
    .from("avatars")
    .upload(path, await file.arrayBuffer(), {
      contentType: "image/jpeg",
      cacheControl: "3600",
    });

  if (uploadError) return fail("Couldn't upload the photo. Please try again.");

  // users.avatar_url stores the path; the header and this page sign it for display.
  const { error: saveError } = await admin
    .from("users")
    .update({ avatar_url: path, updated_at: new Date().toISOString() })
    .eq("id", id);

  if (saveError) {
    await admin.storage.from("avatars").remove([path]);
    return fail("Couldn't save the photo to your profile. Please try again.");
  }

  // Best effort: delete the previous photo, only inside this user's own folder.
  if (oldPath && oldPath !== path && oldPath.startsWith(`${id}/`)) {
    await admin.storage.from("avatars").remove([oldPath]);
  }

  const { data: signed } = await admin.storage.from("avatars").createSignedUrl(path, 3600);
  if (!signed?.signedUrl) return fail("Photo saved, but it couldn't be shown. Refresh the page.");

  return { ok: true, url: signed.signedUrl };
}

// ---------------------------------------------------------------------
// "Request Password Change": creates a notification that admins see in the bell.
// ---------------------------------------------------------------------
export async function requestPasswordChange(): Promise<ActionResult> {
  const id = await currentUserId();
  if (!id) return fail("Please sign in again.");

  const admin = createAdminClient();

  const { data: profile } = await admin
    .from("users")
    .select("full_name, is_active")
    .eq("id", id)
    .maybeSingle();

  if (!profile || !profile.is_active) return fail("Your account can't make this request.");

  const { error } = await admin.from("notifications").insert({
    type: "password_change_request",
    user_id: id,
    message: `${profile.full_name} requested a password change.`,
  });

  if (error) {
    if (error.code === "23505") {
      return fail("You already have a request waiting for an administrator.");
    }
    return fail("Couldn't send your request. Please try again.");
  }

  return ok;
}
