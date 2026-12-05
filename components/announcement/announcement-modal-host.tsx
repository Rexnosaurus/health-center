"use client";

import { useEffect, useState } from "react";
import Modal from "@/components/shared/Modal";
import type { AnnouncementType } from "@/lib/services/announcements";
import AnnouncementDetails from "./announcement-details";

const OPEN_ANNOUNCEMENT_EVENT = "open-announcement";

type AnnouncementDetail = {
  id: number;
  title: string;
  content: string;
  announcementType: string;
  startsAt: string | null;
  endsAt: string | null;
  publishedAt: string;
};

const TYPES: AnnouncementType[] = ["general", "advisory", "reminder"];

export default function AnnouncementModalHost() {
  const [open, setOpen] = useState(false);
  const [data, setData] = useState<AnnouncementDetail | null>(null);

  useEffect(() => {
    const onOpen = (e: Event) => {
      const detail = (e as CustomEvent<AnnouncementDetail>).detail;
      if (!detail) return;
      setData(detail);
      setOpen(true);
    };
    window.addEventListener(OPEN_ANNOUNCEMENT_EVENT, onOpen);
    return () => window.removeEventListener(OPEN_ANNOUNCEMENT_EVENT, onOpen);
  }, []);

  if (!data) return null;

  const type = TYPES.includes(data.announcementType as AnnouncementType)
    ? (data.announcementType as AnnouncementType)
    : "general";

  return (
    <Modal
      state={open}
      stateSetter={setOpen}
      modalWindowClassName="min-w-[40%] justify-start items-start"
    >
      <AnnouncementDetails
        title={data.title}
        type={type}
        content={data.content}
        startsAt={data.startsAt ? new Date(data.startsAt) : null}
        endsAt={data.endsAt ? new Date(data.endsAt) : null}
      />
    </Modal>
  );
}
