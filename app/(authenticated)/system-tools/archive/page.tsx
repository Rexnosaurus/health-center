import { Suspense } from "react";
import { requireAdmin } from "@/lib/utils/ProfileCache";
import { Settings } from "lucide-react";
import BannerCard from "@/components/layout/banner-card";
import ArchiveBrowser from "@/components/archive/archive-browser";

async function AdminContent() {
  await requireAdmin();

  return (
    <div className="flex flex-col gap-4 p-6 px-6 w-full h-full">
      <BannerCard
        img={{ src: "/static/maderan-card.png", alt: "Admin banner" }}
        icon={<Settings className="h-24 w-24 stroke-1" />}
        header="System Tools"
        headerClassName="text-lg"
        main="Archive"
        mainClassName="text-3xl font-semibold"
        footer="View and manage archived records from all modules"
        footerClassName="text-lg"
      />

      <ArchiveBrowser />
    </div>
  );
}

export default function AdminPage() {
  return (
    <Suspense
      fallback={
        <div className="flex flex-col gap-4">
          <div className="h-28 w-full animate-pulse rounded-[16px] bg-gray-200" />
        </div>
      }
    >
      <AdminContent />
    </Suspense>
  );
}
