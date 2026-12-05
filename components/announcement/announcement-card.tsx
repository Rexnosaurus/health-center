"use client";

import { Announcement } from "@/lib/services/announcements";
import DeleteAnnouncementButton from "./announcement-delete-button";
import Modal from "../shared/Modal";
import AnnouncementDetails, { TYPE_STYLES } from "./announcement-details";
import { useState } from "react";

const formatter = new Intl.DateTimeFormat("en-PH", {
  dateStyle: "medium",
  timeZone: "Asia/Manila",
});

export default function AnnouncementCard({
  a,
  canDelete,
  schedule,
}: {
  a: Announcement;
  canDelete: boolean;
  schedule: string | null;
}) {
  const [annCardOpen, setAnnCardOpen] = useState(false);

  return (
    <div onClick={() => setAnnCardOpen(true)}>
      {/*<Link href={"/system-tools/announcement"}>*/}
      <div className="flex items-center justify-between gap-3">
        <span
          className={`rounded-full px-2 py-0.5 text-xs font-medium capitalize ${TYPE_STYLES[a.type]}`}
        >
          {a.type}
        </span>
        <div className="flex items-center gap-3">
          <time className="text-xs text-gray-500">
            {formatter.format(a.publishedAt)}
          </time>
          {canDelete && <DeleteAnnouncementButton id={a.id} />}
        </div>
      </div>

      <Modal
        state={annCardOpen}
        stateSetter={setAnnCardOpen}
        modalWindowClassName="min-w-[40%] justify-start items-start"
      >
        <AnnouncementDetails
          title={a.title}
          type={a.type}
          content={a.content}
          startsAt={a.startsAt ?? null}
          endsAt={a.endsAt ?? null}
        />
      </Modal>

      <h3 className="mt-2 font-semibold">{a.title}</h3>
      <p className="mt-1 line-clamp-3 whitespace-normal text-sm text-gray-600">
        {a.content}
      </p>
      {schedule && <p className="mt-2 text-xs text-gray-500">{schedule}</p>}
      {/*</Link>*/}
    </div>
  );
}
