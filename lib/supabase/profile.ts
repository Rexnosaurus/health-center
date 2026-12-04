import { createClient } from "@/lib/supabase/server";


export async function getProfile() {
  const supabase = await createClient();

  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return null;

  const { data: profile } = await supabase
    .from("profiles")
    .select("full_name, role, avatar_url, is_active")
    .eq("id", user.id)
    .single();

  if (!profile) return null;

  let avatarSrc: string | null = null;
  if (profile.avatar_url) {
    const { data } = await supabase.storage
      .from("avatars")
      .createSignedUrl(profile.avatar_url, 3600);
    avatarSrc = data?.signedUrl ?? null;
  }
    return {
    fullName: (profile.full_name ?? "") as string,
    role: profile.role as string,
    avatarSrc,
    is_active: profile.is_active as string,
    };
}