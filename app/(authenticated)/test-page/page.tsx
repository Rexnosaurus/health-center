"use client";

import Link from "next/link";
import BannerCard from "./BannerCardTest";
import { Baby } from "lucide-react";
import SearchBar from "@/components/shared/search-bar";
import MaternalCareTable from "@/lib/services/maternal-care-table"
import { useRecordSearch } from "@/lib/services/use-record-search";
import { useState } from "react";
import Modal from "@/components/shared/Modal";

export default function MaternalCare() {
  const [state, setState] = useState(false);

  return (
    <div className="bg-gradient-to-t from-green-400 to-white top-[48px] w-full h-full p-6">
      <button
      onClick={() => setState(true)}>test</button>
      <Modal
      state={state}
      stateSetter={setState}>
        <div>
          something
        </div>
      </Modal>
    </div>
  );
}