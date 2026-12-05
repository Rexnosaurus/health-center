"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { Bell, Check, KeyRound, Megaphone } from "lucide-react";
import { twMerge } from "tailwind-merge";
import {
  listNotifications,
  markAllNotificationsRead,
  markNotificationRead,
  resolveNotification,
  type NotificationItem,
} from "@/lib/actions/notifications";

const POLL_MS = 30_000;

export const OPEN_ANNOUNCEMENT_EVENT = "open-announcement";

function timeAgo(iso: string) {
  const seconds = Math.max(0, Math.round((Date.now() - new Date(iso).getTime()) / 1000));
  if (seconds < 60) return "Just now";
  const minutes = Math.floor(seconds / 60);
  if (minutes < 60) return `${minutes} min ago`;
  const hours = Math.floor(minutes / 60);
  if (hours < 24) return `${hours} hr ago`;
  const days = Math.floor(hours / 24);
  return `${days} ${days === 1 ? "day" : "days"} ago`;
}

type Notice = { kind: "ok" | "error"; text: string };

export default function NotificationBell() {
  const [open, setOpen] = useState(false);
  const [items, setItems] = useState<NotificationItem[]>([]);
  const [pending, setPending] = useState(0);
  const [busyId, setBusyId] = useState<string | null>(null);
  const [notice, setNotice] = useState<Notice | null>(null);
  const rootRef = useRef<HTMLDivElement>(null);

  const load = useCallback(async () => {
    try {
      const result = await listNotifications();
      setItems(result.items);
      setPending(result.pending);
    } catch {
    }
  }, []);

  useEffect(() => {
    load();
    const timer = setInterval(() => {
      if (!document.hidden) load();
    }, POLL_MS);
    return () => clearInterval(timer);
  }, [load]);

  useEffect(() => {
    if (open) load();
  }, [open, load]);

  useEffect(() => {
    if (!open) return;
    const onDown = (e: MouseEvent) => {
      if (!rootRef.current?.contains(e.target as Node)) setOpen(false);
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(false);
    };
    document.addEventListener("mousedown", onDown);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("mousedown", onDown);
      document.removeEventListener("keydown", onKey);
    };
  }, [open]);

  const act = async (n: NotificationItem, sendLink: boolean) => {
    setNotice(null);
    setBusyId(n.id);
    try {
      const result = await resolveNotification(n.id, sendLink);
      if (!result.ok) {
        setNotice({ kind: "error", text: result.error });
      } else {
        if (sendLink) setNotice({ kind: "ok", text: "Reset link sent." });
        await load();
      }
    } catch {
      setNotice({ kind: "error", text: "Something went wrong. Please try again." });
    } finally {
      setBusyId(null);
    }
  };

  // Announcement notifications: open the modal and mark as read
  const openAnnouncement = async (n: NotificationItem) => {
    if (!n.announcement) return;
    setOpen(false);
    window.dispatchEvent(new CustomEvent(OPEN_ANNOUNCEMENT_EVENT, { detail: n.announcement }));

    if (!n.handled) {
      setItems((prev) => prev.map((x) => (x.id === n.id ? { ...x, handled: true } : x)));
      setPending((p) => Math.max(0, p - 1));
      try {
        await markNotificationRead(n.id);
      } catch {
        
      }
      await load();
    }
  };

  const markAllRead = async () => {
    setNotice(null);
    try {
      const result = await markAllNotificationsRead();
      if (!result.ok) setNotice({ kind: "error", text: result.error });
      await load();
    } catch {
      setNotice({ kind: "error", text: "Something went wrong. Please try again." });
    }
  };

  const hasUnreadAnnouncements = items.some((n) => n.type === "announcement" && !n.handled);

  const button =
    "rounded-lg px-3 py-1.5 text-xs font-medium disabled:opacity-50";

  return (
    <div ref={rootRef} className="relative">
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        aria-haspopup="dialog"
        aria-expanded={open}
        aria-label={pending > 0 ? `Notifications, ${pending} new` : "Notifications"}
        className="relative flex h-10 w-10 items-center justify-center rounded-full text-gray-700 hover:bg-slate-100"
      >
        <Bell className="h-6 w-6 stroke-1" />
        {pending > 0 && (
          <span className="absolute right-1 top-1 flex h-4 min-w-4 items-center justify-center rounded-full bg-red-500 px-1 text-[10px] font-semibold text-white">
            {pending > 9 ? "9+" : pending}
          </span>
        )}
      </button>

      {open && (
        <div
          role="dialog"
          aria-label="Notifications"
          className="fixed inset-x-4 top-14 z-50 overflow-hidden rounded-xl border border-slate-200 bg-white shadow-lg sm:absolute sm:inset-x-auto sm:right-0 sm:top-full sm:mt-2 sm:w-96"
        >
          <div className="flex items-center justify-between border-b border-slate-100 px-4 py-3">
            <h2 className="text-sm font-bold text-gray-900">Notifications</h2>
            <div className="flex items-center gap-3">
              {hasUnreadAnnouncements && (
                <button
                  type="button"
                  onClick={markAllRead}
                  className="text-xs font-medium text-blue-600 hover:underline"
                >
                  Mark all read
                </button>
              )}
              <span className="text-xs text-gray-500">
                {pending === 0 ? "All caught up" : `${pending} new`}
              </span>
            </div>
          </div>

          {notice && (
            <p
              role="status"
              className={twMerge(
                "px-4 py-2 text-xs",
                notice.kind === "ok" ? "bg-green-50 text-green-700" : "bg-red-50 text-red-600",
              )}
            >
              {notice.text}
            </p>
          )}

          {items.length === 0 ? (
            <p className="px-4 py-8 text-center text-sm text-gray-500">
              Nothing here yet. New announcements will show up in this list.
            </p>
          ) : (
            <ul className="max-h-96 divide-y divide-slate-100 overflow-y-auto">
              {items.map((n) =>
                n.type === "announcement" ? (
                  <li key={n.id}>
                    <button
                      type="button"
                      onClick={() => openAnnouncement(n)}
                      className={twMerge(
                        "flex w-full gap-3 px-4 py-3 text-left hover:bg-slate-50",
                        n.handled && "opacity-60",
                      )}
                    >
                      <span className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-amber-50 text-amber-600">
                        <Megaphone className="h-4 w-4" />
                      </span>
                      <div className="min-w-0 flex-1">
                        <p
                          className={twMerge(
                            "text-sm text-gray-900",
                            !n.handled && "font-semibold",
                          )}
                        >
                          {n.message}
                        </p>
                        <p className="text-xs text-gray-500">{timeAgo(n.createdAt)}</p>
                      </div>
                      {!n.handled && (
                        <span
                          aria-label="Unread"
                          className="mt-2 h-2 w-2 shrink-0 rounded-full bg-blue-500"
                        />
                      )}
                    </button>
                  </li>
                ) : (
                  <li key={n.id} className={twMerge("flex gap-3 px-4 py-3", n.handled && "opacity-60")}>
                    <span className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-blue-50 text-blue-600">
                      <KeyRound className="h-4 w-4" />
                    </span>

                    <div className="min-w-0 flex-1">
                      <p className="text-sm text-gray-900">{n.message}</p>
                      <p className="text-xs text-gray-500">{timeAgo(n.createdAt)}</p>

                      {n.handled ? (
                        <p className="mt-1 flex items-center gap-1 text-xs text-green-700">
                          <Check className="h-3.5 w-3.5" />
                          Handled
                        </p>
                      ) : (
                        <div className="mt-2 flex gap-2">
                          {n.type === "password_change_request" && (
                            <button
                              type="button"
                              onClick={() => act(n, true)}
                              disabled={busyId === n.id}
                              className={twMerge(button, "bg-blue-600 text-white hover:bg-blue-700")}
                            >
                              {busyId === n.id ? "Sending..." : "Send reset link"}
                            </button>
                          )}
                          <button
                            type="button"
                            onClick={() => act(n, false)}
                            disabled={busyId === n.id}
                            className={twMerge(
                              button,
                              "border border-slate-300 text-gray-700 hover:bg-slate-50",
                            )}
                          >
                            Dismiss
                          </button>
                        </div>
                      )}
                    </div>
                  </li>
                ),
              )}
            </ul>
          )}
        </div>
      )}
    </div>
  );
}