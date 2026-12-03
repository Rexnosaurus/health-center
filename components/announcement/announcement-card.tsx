"use client";

import { Announcement, AnnouncementType } from "@/lib/services/announcements";
import DeleteAnnouncementButton from "./announcement-delete-button";
import Modal from "../shared/Modal";
import LineSeparator from "../layout/LineSeparator";
import { useState } from "react";

const formatter = new Intl.DateTimeFormat("en-PH", {
  dateStyle: "medium",
  timeZone: "Asia/Manila",
});

const dateTimeFormatter = new Intl.DateTimeFormat("en-PH", {
  dateStyle: "medium",
  timeStyle: "short",
  timeZone: "Asia/Manila",
});

const TYPE_STYLES: Record<AnnouncementType, string> = {
  general: "bg-green-100 text-gray-700",
  advisory: "bg-amber-100 text-amber-800",
  reminder: "bg-blue-100 text-blue-800",
};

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
        <div className="flex flex-col w-full">
          <header className="flex flex-row gap-0.5">
            <div className="flex flex-row gap-2 w-full">
              <h2 className="flex font-bold text-lg text-center justify-center items-center">{a.title}</h2>
              <span
                className={`flex rounded-full px-2 py-0.5 justify-center items-center ${TYPE_STYLES[a.type]}`}
              >
                <p className="text-xs font-medium capitalize text-center">
                  {a.type}
                </p>
              </span>
              <div className="flex flex-col lg:flex-row w-fit gap-1 ml-auto text-sm justify-start  text-nowrap">
                { a.startsAt &&
                    <p>{`Starts at: ${formatter.format(a.startsAt)}`}</p>
                }
                { a.endsAt &&
                    <p>{`until ${formatter.format(a.endsAt)}`}</p>
                }
              </div>
            </div>
          </header>

          <LineSeparator />

          <div className="flex flex-col gap-4">
            <div>
              <p className="text-sm">{a.content}</p>
            </div>
          </div>
        </div>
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
