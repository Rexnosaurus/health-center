"use client";

import LineSeparator from "@/components/layout/LineSeparator";
import type { AnnouncementType } from "@/lib/services/announcements";

const formatter = new Intl.DateTimeFormat("en-PH", {
  dateStyle: "medium",
  timeZone: "Asia/Manila",
});

export const TYPE_STYLES: Record<AnnouncementType, string> = {
  general: "bg-green-100 text-gray-700",
  advisory: "bg-amber-100 text-amber-800",
  reminder: "bg-blue-100 text-blue-800",
};

export default function AnnouncementDetails({
  title,
  type,
  content,
  startsAt,
  endsAt,
}: {
  title: string;
  type: AnnouncementType;
  content: string;
  startsAt: Date | null;
  endsAt: Date | null;
}) {
  return (
    <div className="flex flex-col w-full">
      <header className="flex flex-row gap-0.5">
        <div className="flex flex-row gap-2 w-full">
          <h2 className="flex font-bold text-lg text-center justify-center items-center">
            {title}
          </h2>
          <span
            className={`flex rounded-full px-2 py-0.5 justify-center items-center ${TYPE_STYLES[type]}`}
          >
            <p className="text-xs font-medium capitalize text-center">{type}</p>
          </span>
          <div className="flex flex-col lg:flex-row w-fit gap-1 ml-auto text-sm justify-start  text-nowrap">
            {startsAt && <p>{`Starts at: ${formatter.format(startsAt)}`}</p>}
            {endsAt && <p>{`until ${formatter.format(endsAt)}`}</p>}
          </div>
        </div>
      </header>

      <LineSeparator />

      <div className="flex flex-col gap-4">
        <div>
          <p className="text-sm">{content}</p>
        </div>
      </div>
    </div>
  );
}
