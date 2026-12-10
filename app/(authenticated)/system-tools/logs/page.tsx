import { Suspense } from "react";
import { requireAdmin } from "@/lib/utils/ProfileCache";
import { Logs } from "lucide-react";
import BannerCard from "@/components/layout/banner-card";
import LogsBrowser from "@/components/logs/logs-browser";

async function AdminContent() {
  await requireAdmin();

  return (
    <div className="flex flex-col gap-4 p-6 px-6 w-full min-h-screen h-fit bg-gradient-to-t from-blue-200 to-white">
      <BannerCard
        icon={<Logs className="h-24 w-24 stroke-1" />}
        overlayColorClassName=""
        header="System Tools"
        headerClassName="text-lg"
        main="Audit Logs"
        mainClassName="text-3xl font-semibold"
        footer="See who registered each patient and who dispensed supplements to whom"
        footerClassName="text-lg"
      />

      <LogsBrowser SearchFilter/>
    </div>
  );
}

export default function LogsPage() {
  return (
    <Suspense
      fallback={
        <div className="flex flex-col gap-4 p-6">
          <div className="h-28 w-full animate-pulse rounded-[16px] bg-gray-200" />
        </div>
      }
    >
      <AdminContent />
    </Suspense>
  );
}