import {
    getAnnouncements,
    type AnnouncementType,
} from "@/lib/services/announcements";
import DeleteAnnouncementButton from "./announcement-delete-button";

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

function scheduleLabel(startsAt: Date | null, endsAt: Date | null): string | null {
    if (startsAt && endsAt)
        return `${dateTimeFormatter.format(startsAt)} – ${dateTimeFormatter.format(endsAt)}`;
    if (startsAt) return `From ${dateTimeFormatter.format(startsAt)}`;
    if (endsAt) return `Until ${dateTimeFormatter.format(endsAt)}`;
    return null;
}

export default async function AnnouncementsList({
    canDelete = false,
}: {
    canDelete?: boolean;
}) {
    const announcements = await getAnnouncements(10);

    if (announcements.length === 0) {
        return <p className="text-sm text-gray-500">No announcements yet.</p>;
    }

    return (
        <ul className="flex min-h-0 flex-1 flex-col gap-3 overflow-y-auto">
            {announcements.map((a) => {
                const schedule = scheduleLabel(a.startsAt, a.endsAt);

                return (
                    <li key={a.id} className="rounded-xl border bg-white p-4 shadow-sm">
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
                        <h3 className="mt-2 font-semibold">{a.title}</h3>
                        <p className="mt-1 line-clamp-3 whitespace-normal text-sm text-gray-600">
                            {a.content}
                        </p>
                        {schedule && (
                            <p className="mt-2 text-xs text-gray-500">{schedule}</p>
                        )}
                    </li>
                );
            })}
        </ul>
    );
}