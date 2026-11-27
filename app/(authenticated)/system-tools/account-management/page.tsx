import { Suspense } from "react";
import Link from "next/link";
import { requireAdmin } from "@/lib/utils/ProfileCache";
import { Users } from "lucide-react";
import BannerCard from "@/components/layout/banner-card";

async function AccountManagementContent() {
  await requireAdmin();

  return (
    <div className="flex flex-col gap-4 p-6 px-6">
      <BannerCard
        img={{
          src: "/static/maderan-card.png",
          alt: "Account Management banner",
        }}
        icon={<Users className="h-24 w-24 stroke-1" />}
        header="System Tools"
        headerClassName="text-lg"
        main="Account Management"
        mainClassName="text-3xl font-semibold"
        footer="Create accounts or edit user permissions"
        footerClassName="text-lg"
      />

      <Link
        className="rounded-full bg-blue-600 px-5 py-2.5 text-sm text-center font-medium text-white hover:bg-blue-700"
        href="/system-tools/account-management/add-account"
      >
        + Add Account
      </Link>
    </div>
  );
}

export default function AccountManagementPage() {
  return (
    <Suspense
      fallback={
        <div className="p-6 px-6">
          <div className="h-28 w-full animate-pulse rounded-[16px] bg-gray-200" />
        </div>
      }
    >
      <AccountManagementContent />
    </Suspense>
  );
}
