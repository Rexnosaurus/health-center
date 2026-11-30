import { getProfile } from "@/lib/utils/ProfileCache";
import { createClient } from "@/lib/supabase/server";
import NavbarLogout from "../layout/NavbarLogout";

export default async function UserCard() {
    const profile = await getProfile();
    if (!profile) return null;

    const initial = profile.full_name?.trim().charAt(0).toUpperCase() || "?";

    let src: string | null = null;
    if (profile.avatar_url) {
        const supabase = await createClient();
        const { data } = await supabase.storage
            .from("avatars")
            .createSignedUrl(profile.avatar_url, 3600);
        src = data?.signedUrl ?? null;
    }

    return (
        <div className="flex flex-row items-center gap-2">
            <p className="hidden text-sm xl:block">{profile.full_name}</p>
            {src ? (
                <img src={src} alt="" className="h-8 w-8 shrink-0 rounded-full object-cover" />
            ) : (
                <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-blue-100 text-sm font-semibold text-blue-800">
                    {initial}
                </div>
            )}
            <NavbarLogout />
        </div>
    );
}