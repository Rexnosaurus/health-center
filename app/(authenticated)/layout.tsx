import { Suspense } from "react";
import Navbar from "@/components/layout/navbar";
import UserCard from "@/components/shared/user-card-new";
import { getProfile } from "@/lib/utils/ProfileCache";
import SessionRefresh from "@/lib/utils/auth/SessionRefresh";

async function NavbarWithRole() {
  const profile = await getProfile();
  const isAdmin = profile?.role === "admin" && profile.is_active;

  return <Navbar isAdmin={isAdmin} userSlot={<UserCard />} />;
}

export default function AuthenticatedLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="flex w-screen h-screen flex-col bg-gray-100">
      <SessionRefresh />
      <Suspense fallback={<div className="sticky top-0 z-50 min-h-12 h-12 shrink-0 bg-[#fffbfb] shadow-md" />}>
        <NavbarWithRole />
      </Suspense>
      <main className="flex-1 w-screen h-screen">{children}</main>
    </div>
  );
}