import { Suspense } from "react";
import { redirect } from "next/navigation";
import { getMyProfile } from "@/lib/services/profile";
import ProfileView from "./profile-view";

// Reading the signed-in user is request-time data, so it has to sit inside
// <Suspense>. The shell renders at once and the profile streams in.
async function ProfileContent() {
  const profile = await getMyProfile();
  if (!profile) redirect("/login");
  return <ProfileView profile={profile} />;
}

function ProfileSkeleton() {
  return (
    <div className="h-full overflow-y-auto p-6" aria-busy="true">
      <div className="mx-auto grid max-w-6xl grid-cols-1 gap-6 lg:grid-cols-[260px_1fr]">
        <div className="h-72 animate-pulse rounded-2xl bg-white" />
        <div className="flex flex-col gap-6">
          <div className="h-28 animate-pulse rounded-2xl bg-slate-200" />
          <div className="h-80 animate-pulse rounded-2xl bg-white" />
          <div className="h-36 animate-pulse rounded-2xl bg-white" />
        </div>
      </div>
    </div>
  );
}

export default function ProfilePage() {
  return (
    <Suspense fallback={<ProfileSkeleton />}>
      <ProfileContent />
    </Suspense>
  );
}