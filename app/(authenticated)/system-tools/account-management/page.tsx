"use client";

import BannerCard from "@/components/layout/banner-card";
import CreateAccountForm from "./add-account/page";
import UsersList from "./list-account/page";
import { useAccountSearch } from "@/lib/services/use-accounts";
import { UserCog } from "lucide-react";

export default function AccountManagement() {
  const accounts = useAccountSearch();
  return (
    <div className="w-full bg-gradient-to-t from-blue-200 to-white min-h-[calc(100vh-34px)] flex flex-col p-6 gap-4 overflow-hidden">
      <BannerCard
              img={{ src: "/static/philpen.png", alt: "PhilPEN banner" }}
              icon={<UserCog className="h-24 w-24 stroke-1" />}
              overlayColorClassName="bg-gradient-to-r from-blue-500 via-indigo-300 via-55% to-blue-500/35"
              header="Target Client List"
              headerClassName="text-lg"
              main="PhilPEN Risk Assessment"
              mainClassName="text-3xl font-semibold"
              footer="Assess and evaluate patient cardiovascular disease risk factors"
              footerClassName="text-lg"
              imgClassName="top-[-6rem] w-[50%]"
            />
      <CreateAccountForm onCreated={accounts.refresh} />
      <UsersList accounts={accounts} />
    </div>
  );
}