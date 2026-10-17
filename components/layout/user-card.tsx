import { getProfile } from "@/lib/supabase/profile";
export default async function UserCard() {
  const profile = await getProfile();
  if (!profile) return null;

  const initials = (profile.fullName || "?")
    .split(" ")
    .map((n) => n[0])
    .slice(0, 2)
    .join("")
    .toUpperCase();

  return (
    <div className="flex items-center gap-3">
      <div className="hidden flex flex-col leading-tight xl:flex">
        <span className="text-xs font-semibold text-gray-900">
          {profile.fullName || "Unnamed user"}
        </span>
        <span className="text-xs capitalize text-gray-600">{profile.role}</span>
      </div>
      <div>
        {profile.avatarSrc ? (
          <img
            src={profile.avatarSrc}
            alt={profile.fullName}
            loading="lazy"
            className="h-9 w-9 rounded-full object-cover"
          />
        ) : (
          <div className="flex h-9 w-9 items-center justify-center rounded-full bg-sky-500 text-xs font-semibold text-white">
            {initials}
          </div>
        )}
      </div>
    </div>
  );
}