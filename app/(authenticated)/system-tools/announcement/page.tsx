import BannerCard from "@/components/layout/banner-card";
import AnnouncementForm from "@/components/announcement/announcement-form";
import AnnouncementsList from "@/components/announcement/announcement-list";
import { Megaphone, Pen } from "lucide-react";
import { Suspense } from "react";
import { requireAdmin } from "@/lib/utils/ProfileCache";

async function AdminContent() {
  await requireAdmin();

  return (
  <div className="w-full bg-gradient-to-t from-blue-200 to-white min-h-[calc(100vh-34px)] flex flex-col p-6 gap-4 overflow-hidden">
    <BannerCard
      img={{ src: "/static/Maternalcare.png", alt: "Maternal care banner" }}
      icon={<Megaphone className="h-24 w-24 stroke-1" />}
      overlayColorClassName="bg-gradient-to-r from-blue-500 via-blue-300 via-55% to-blue-500/35"
      header="Admin Tools"
      headerClassName="text-lg"
      main="Announcement"
      mainClassName="text-3xl font-semibold"
      footer="Create and manage important announcements for all users"
      footerClassName="text-lg"
    />

    <div className="grid flex-1 min-h-0 grid-cols-2 grid-rows-[1fr_1fr] md:grid-cols-[70%_minmax(0,1fr)] md:grid-rows-1 gap-4 overflow-hidden">
      {/* Recent Announcements */}
      <section
        aria-labelledby="recent-announcements-heading"
        className="flex flex-col min-h-0 rounded-[16px] p-4 bg-white border-2 border-gray-300 overflow-hidden"
      >
        <header className="flex items-center gap-1.5 border-b pb-3 shrink-0">
          <Megaphone />
          <h2 id="recent-announcements-heading" className="font-bold text-lg">
            Recent Announcement
          </h2>
        </header>
        <div className="flex-1 min-h-0 overflow-y-auto p-4">
          {/* announcement list */}
          <Suspense>
            <AnnouncementsList canDelete />
          </Suspense>
        </div>
      </section>

      {/* Create Announcement */}
      <aside className="flex flex-col min-h-0 rounded-[16px] p-4 bg-white border-2 border-gray-300 overflow-y-auto">
        <header className="flex items-center gap-1.5 border-b pb-3 shrink-0">
          <Pen />
          <h2 className="font-bold text-nowrap">Create Announcement</h2>
        </header>

        {/* Form Fields */}
        <div className="col-span-2 min-h-0 space-y-5 overflow-y-auto pt-4">
          <AnnouncementForm />
        </div>
      </aside>
    </div>
  </div>
  )
}
export default function Announcement() {
  return (
    <Suspense>
      <AdminContent />
    </Suspense>
  );
}
