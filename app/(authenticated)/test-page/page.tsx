"use client";
import Link from "next/link";
import BannerCard from "./BannerCardTest";
import { Baby } from "lucide-react";
import SearchBar from "@/components/layout/search-bar";
import MaternalCareTable from "@/lib/services/maternal-care-table"
import { useRecordSearch } from "@/lib/services/use-record-search";

export default function MaternalCare() {
  const s = useRecordSearch("maternal", 10);

  return (
    <div className="bg-gradient-to-t from-green-400 to-white top-[48px] w-full h-full p-6">
      <BannerCard
        img={{ src: "/static/Maternalcare.png", alt: "Maternal care banner" }}
        icon={<Baby className="h-24 w-24 stroke-1" />}
        overlayColorClassName="bg-gradient-to-r from-pink-500 via-pink-300 via-55% to-pink-500/35"
        header="Target Client List"
        headerClassName="text-lg"
        main="Maternal Care and Services"
        mainClassName="text-3xl font-semibold"
        footer="Track prenatal checkups, maternal health services, and pregnancy outcomes"
        footerClassName="text-lg"
        imgClassName="top-[-9.5rem]"
      />
    </div>
  );
}