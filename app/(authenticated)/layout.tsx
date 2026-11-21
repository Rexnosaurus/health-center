import Navbar from "@/components/layout/navbar";
import { Suspense } from "react";

export default function AuthenticatedLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="flex min-h-screen h-fit w-full flex-col bg-gray-50">
      { /* OLD LAYOUT CODE
      <Navbar
        userSlot={
          <Suspense
            fallback={<div className="h-9 w-36 animate-pulse rounded-lg bg-gray-300" />}
          >
            {/* <UserCard /> //}
          </Suspense>
        }
      />
    */}
        <Navbar />  
      <main className="flex-1 min-h-full h-fit">{children}</main>
    </div>
  );
}