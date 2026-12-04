import { Suspense } from "react";
import { requireAdmin } from "@/lib/utils/ProfileCache";
import AccountManagement from "./account-management";

async function AdminContent() {
  await requireAdmin();
  return <AccountManagement />;
}

export default function AccountManagementPage() {
  return (
    <Suspense
      fallback={<div className="h-fill self-center justify-center animate-pulse rounded-[16px] bg-gray-200" />}
    >
      <AdminContent/>
    </Suspense>
  );
}