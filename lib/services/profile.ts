import "server-only";
import { createClient } from "@/lib/supabase/server";
import { createAdminClient } from "@/lib/supabase/admin";

// Save as: lib/services/profile.ts

export type Profile = {
  id: string;
  fullName: string;
  email: string;
  role: string;
  isActive: boolean;
  contactNumber: string | null;
  department: string | null;
  avatarUrl: string | null;
  passwordRequestPending: boolean;
};

/** The signed-in user's own profile. The id always comes from the verified session. */
export async function getMyProfile(): Promise<Profile | null> {
  const supabase = await createClient();
  const { data } = await supabase.auth.getUser();
  const user = data.user;
  if (!user) return null;

  const admin = createAdminClient();

  const [{ data: row }, { count }] = await Promise.all([
    admin
      .from("users")
      .select("full_name, role, is_active, contact_number, department, avatar_url")
      .eq("id", user.id)
      .maybeSingle(),
    admin
      .from("notifications")
      .select("id", { count: "exact", head: true })
      .eq("user_id", user.id)
      .eq("type", "password_change_request")
      .is("handled_at", null),
  ]);

  if (!row) return null;

  // users.avatar_url holds a path inside the private "avatars" bucket
  // (same convention as user-card-new.tsx), so sign it for display.
  let avatarUrl: string | null = null;
  if (row.avatar_url) {
    const { data: signed } = await admin.storage
      .from("avatars")
      .createSignedUrl(row.avatar_url, 3600);
    avatarUrl = signed?.signedUrl ?? null;
  }

  return {
    id: user.id,
    fullName: row.full_name,
    email: user.email ?? "",
    role: row.role,
    isActive: row.is_active,
    contactNumber: row.contact_number,
    department: row.department,
    avatarUrl,
    passwordRequestPending: (count ?? 0) > 0,
  };
}
