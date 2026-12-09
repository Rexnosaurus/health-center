import { Suspense } from "react";
import Link from "next/link";
import { requireAdmin } from "@/lib/utils/ProfileCache";
import { Users, Logs, ShieldCheck, Settings, Megaphone, Archive } from "lucide-react";
import ToolsCard from "@/components/shared/tools-card";
import BannerCard from "@/components/layout/banner-card";

const ADMIN_TOOLS = [
  {
    id: "accountmanagement",
    className: "w-full bg-blue-100 border-blue-300 border",
    header: "Account Management",
    main: "Create accounts or edit user permissions",
    buttonText: "Manage Accounts",
    buttonHref: "/system-tools/account-management",
    buttonClassName: "bg-blue-300 text-blue-800",
    icon: <Users className="stroke-1 stroke-blue-600" />,
    colorTabClassName: "",
  },
  // {
  //   id: "auditlogs",
  //   href: "/system-tools/logs",
  //   className: "m-h-10 h-full w-full bg-green-100 border-green-300 border",
  //   header: "Audit Logs",
  //   main: "View or export system change logs",
  //   buttonText: "View Logs",
  //   buttonHref: "system-tools/logs",
  //   buttonClassName: "bg-green-300 text-green-800",
  //   icon: <Logs className="stroke-1 stroke-green-800" />,
  //   colorTabClassName: "",
  // },
  {
    id: "announement",
    className: "w-full bg-red-100 border-red-300 border",
    header: "Announcement",
    main: "Create and post announcement",
    buttonText: "Create Announcement",
    buttonHref: "/system-tools/announcement",
    buttonClassName: "bg-red-300 text-red-800",
    icon: <Megaphone className="stroke-1 stroke-red-800" />,
    colorTabClassName: "",
  },
  {
    id: "archive",
    className: "w-full bg-green-100 border-green-300 border",
    header: "Archive",
    main: "View and restore archived data",
    buttonText: "View Archive",
    buttonHref: "/system-tools/archive",
    buttonClassName: "bg-green-300 text-green-800",
    icon: <Archive className="stroke-1 stroke-green-800" />,
    colorTabClassName: "",
  },
];

async function AdminContent() {
  await requireAdmin();

  return (
    <div className="flex flex-col gap-4 p-6 px-6 w-full min-h-screen h-fit">
      <BannerCard
        img={{ src: "/static/maderan-card.png", alt: "Admin banner" }}
        icon={<Settings className="h-24 w-24 stroke-1" />}
        header="System Tools"
        headerClassName="text-lg"
        main="Admin Dashboard"
        mainClassName="text-3xl font-semibold"
        footer="Manage user accounts, permissions, and system audit logs"
        footerClassName="text-lg"
      />

      <div className="grid min-h-0 grid-cols-1 md:grid-cols-2 lg:grid-cols-4 content-start md:grid-rows-1 gap-4 mb-4 rounded-[16px]">
        {ADMIN_TOOLS.map((tool) => (
          <ToolsCard
            key={tool.id}
            header={tool.header}
            className={tool.className}
            main={tool.main}
            buttonText={tool.buttonText}
            buttonClassName={tool.buttonClassName}
            icon={tool.icon}
            iconClassName="h-24 w-24 opacity-30"
            colorTabClassName={tool.colorTabClassName} 
            buttonHref={tool.buttonHref}
          />
        ))}
      </div>
    </div>
  );
}

export default function AdminPage() {
  return (
    <Suspense
      fallback={
        <div className="flex flex-col gap-4">
          <div className="h-28 w-full animate-pulse rounded-[16px] bg-gray-200" />
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
            {[1, 2, 3, 4].map((n) => (
              <div
                key={n}
                className="h-40 animate-pulse rounded-xl bg-gray-200"
              />
            ))}
          </div>
        </div>
      }
    >
      <AdminContent />
    </Suspense>
  );
}
