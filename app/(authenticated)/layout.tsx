import { Suspense } from "react";
import Navbar from "@/components/layout/navbar";
import UserCard from "@/components/layout/user-card";

export default function AuthenticatedLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="flex min-h-screen w-full flex-col bg-gray-100">
      <Navbar
        userSlot={
          <Suspense
            fallback={<div className="h-9 w-36 animate-pulse rounded-lg bg-gray-300" />}
          >
            {/* <UserCard /> */}
          </Suspense>
        }
      />
      <main className="flex-1">{children}</main>
    </div>
  );
}