"use client";

import { useEffect, useRef, useState } from "react";
import {
  ChevronLeft,
  ChevronRight,
  Heart,
  KeyRound,
  MoreVertical,
  Pencil,
  Power,
  Search,
  Shield,
  Users,
} from "lucide-react";
import { twMerge } from "tailwind-merge";
import {
  sendPasswordReset,
  setAccountActive,
  type ActionResult,
} from "@/lib/actions/accounts";
import type {
  AccountRow,
  RoleFilter,
  StatusFilter,
  useAccountSearch,
} from "@/lib/services/use-accounts";
import EditAccountDialog from "../edit-account/page";

type Notice = { kind: "ok" | "error"; text: string };

const AVATAR_COLORS = [
  "bg-blue-100 text-blue-700",
  "bg-pink-100 text-pink-700",
  "bg-purple-100 text-purple-700",
  "bg-green-100 text-green-700",
  "bg-amber-100 text-amber-700",
];

const SELECT =
  "rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm font-medium text-gray-800 outline-none focus:border-blue-500";

const initials = (name: string) =>
  name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((w) => w[0])
    .join("")
    .toUpperCase() || "?";

const avatarColor = (name: string) => {
  let sum = 0;
  for (let i = 0; i < name.length; i++) sum += name.charCodeAt(i);
  return AVATAR_COLORS[sum % AVATAR_COLORS.length];
};

function formatLastLogin(value: string | null) {
  if (!value) return "Never";
  const d = new Date(value);
  const date = d.toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  });
  const time = d.toLocaleTimeString("en-US", {
    hour: "2-digit",
    minute: "2-digit",
  });
  return `${date} • ${time}`;
}

function pageWindow(page: number, pages: number) {
  const start = Math.max(1, Math.min(page - 2, pages - 4));
  const end = Math.min(pages, start + 4);
  const out: number[] = [];
  for (let p = start; p <= end; p++) out.push(p);
  return out;
}

function RoleBadge({ role }: { role: string }) {
  const config =
    role === "admin"
      ? { label: "Admin", Icon: Shield, tone: "bg-blue-50 text-blue-700" }
      : role === "bhw"
        ? { label: "BHW", Icon: Users, tone: "bg-emerald-50 text-green-700" }
        : { label: "Midwife", Icon: Heart, tone: "bg-rose-50 text-rose-600" };

  const { label, Icon, tone } = config;

  return (
    <span
      className={twMerge(
        "inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-xs font-medium",
        tone,
      )}
    >
      <Icon className="h-3.5 w-3.5" />
      {label}
    </span>
  );
}

function StatusBadge({ active }: { active: boolean }) {
  return (
    <span
      className={twMerge(
        "inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-medium",
        active ? "bg-green-50 text-green-700" : "bg-slate-100 text-slate-600",
      )}
    >
      <span
        className={twMerge(
          "h-1.5 w-1.5 rounded-full",
          active ? "bg-green-500" : "bg-slate-400",
        )}
      />
      {active ? "Active" : "Inactive"}
    </span>
  );
}

function RowMenu({
  account,
  disabled,
  onToggleActive,
  onPasswordReset,
}: {
  account: AccountRow;
  disabled: boolean;
  onToggleActive: () => void;
  onPasswordReset: () => void;
}) {
  const [pos, setPos] = useState<{ top: number; right: number } | null>(null);
  const buttonRef = useRef<HTMLButtonElement>(null);
  const menuRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!pos) return;
    const close = () => setPos(null);
    const onDown = (e: MouseEvent) => {
      const t = e.target as Node;
      if (!menuRef.current?.contains(t) && !buttonRef.current?.contains(t))
        close();
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") close();
    };
    document.addEventListener("mousedown", onDown);
    document.addEventListener("keydown", onKey);
    window.addEventListener("resize", close);
    window.addEventListener("scroll", close, true);
    return () => {
      document.removeEventListener("mousedown", onDown);
      document.removeEventListener("keydown", onKey);
      window.removeEventListener("resize", close);
      window.removeEventListener("scroll", close, true);
    };
  }, [pos]);

  const toggle = () => {
    if (pos) return setPos(null);
    const r = buttonRef.current?.getBoundingClientRect();
    if (r) setPos({ top: r.bottom + 4, right: window.innerWidth - r.right });
  };

  const choose = (fn: () => void) => () => {
    setPos(null);
    fn();
  };

  const item =
    "flex w-full items-center gap-2 px-3 py-2 text-left text-sm text-gray-800 hover:bg-slate-50";

  return (
    <>
      <button
        ref={buttonRef}
        type="button"
        onClick={toggle}
        disabled={disabled}
        aria-haspopup="menu"
        aria-expanded={pos !== null}
        aria-label={`More actions for ${account.fullName}`}
        className="flex h-8 w-8 items-center justify-center rounded-lg border border-slate-200 bg-white text-gray-600 hover:bg-slate-50 disabled:opacity-50"
      >
        <MoreVertical className="h-4 w-4" />
      </button>

      {pos && (
        <div
          ref={menuRef}
          role="menu"
          style={{ top: pos.top, right: pos.right }}
          className="fixed z-50 w-52 overflow-hidden rounded-lg border border-slate-200 bg-white py-1 shadow-lg"
        >
          <button
            type="button"
            role="menuitem"
            className={item}
            onClick={choose(onToggleActive)}
          >
            <Power className="h-4 w-4 text-gray-500" />
            {account.isActive ? "Deactivate" : "Activate"}
          </button>
          <button
            type="button"
            role="menuitem"
            className={item}
            onClick={choose(onPasswordReset)}
          >
            <KeyRound className="h-4 w-4 text-gray-500" />
            Send password reset
          </button>
        </div>
      )}
    </>
  );
}

export default function UsersList({
  accounts,
}: {
  accounts: ReturnType<typeof useAccountSearch>;
}) {
  const [editing, setEditing] = useState<AccountRow | null>(null);
  const [busyId, setBusyId] = useState<string | null>(null);
  const [notice, setNotice] = useState<Notice | null>(null);

  const {
    search,
    setSearch,
    role,
    setRole,
    status,
    setStatus,
    page,
    setPage,
    pages,
    rows,
    total,
    from,
    to,
    loading,
    typing,
    error,
    refresh,
  } = accounts;

  useEffect(() => {
    if (!notice) return;
    const t = setTimeout(() => setNotice(null), 1000);
    return () => clearTimeout(t);
  }, [notice]);

  const run = async (
    id: string,
    fn: () => Promise<ActionResult>,
    okText: string,
  ) => {
    setNotice(null);
    setBusyId(id);
    try {
      const result = await fn();
      if (result.ok) {
        setNotice({ kind: "ok", text: okText });
        refresh();
      } else {
        setNotice({ kind: "error", text: result.error });
      }
    } catch {
      setNotice({
        kind: "error",
        text: "Something went wrong. Please try again.",
      });
    } finally {
      setBusyId(null);
    }
  };

  const toggleActive = (a: AccountRow) => {
    if (
      a.isActive &&
      !window.confirm(
        `Deactivate ${a.fullName}? They won't be able to sign in.`,
      )
    ) {
      return;
    }
    run(
      a.id,
      () => setAccountActive(a.id, !a.isActive),
      `${a.fullName} was ${a.isActive ? "deactivated" : "activated"}.`,
    );
  };

  const resetPassword = (a: AccountRow) =>
    run(
      a.id,
      () => sendPasswordReset(a.id),
      `Password reset email sent to ${a.email}.`,
    );

  const showSkeleton = loading && rows.length === 0;

  return (
    <section className="rounded-lg border border-slate-200 bg-white p-5">
      <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
        <h2 className="flex items-center gap-2 text-xl font-bold">
          <Users className="h-6 w-6 text-blue-600" />
          Users List
        </h2>

        <div className="flex flex-wrap items-center gap-3">
          <label className="flex items-center gap-2 rounded-lg border border-slate-300 bg-white px-3 py-2 focus-within:border-blue-500">
            <Search className="h-4 w-4 text-gray-500" />
            <input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search users..."
              aria-label="Search users"
              className="w-44 bg-transparent text-sm outline-none"
            />
          </label>

          <select
            value={role}
            onChange={(e) => setRole(e.target.value as RoleFilter)}
            aria-label="Filter by role"
            className={SELECT}
          >
            <option value="all">All Roles</option>
            <option value="admin">Admin</option>
            <option value="midwife">Midwife</option>
            <option value="bhw">BHW</option>
          </select>

          <select
            value={status}
            onChange={(e) => setStatus(e.target.value as StatusFilter)}
            aria-label="Filter by status"
            className={SELECT}
          >
            <option value="all">All Status</option>
            <option value="active">Active</option>
            <option value="inactive">Inactive</option>
          </select>
        </div>
      </div>

      {notice && (
        <p
          role="status"
          className={twMerge(
            "mb-3 rounded-md px-3 py-2 text-sm",
            notice.kind === "ok"
              ? "bg-green-50 text-green-700"
              : "bg-red-50 text-red-600",
          )}
        >
          {notice.text}
        </p>
      )}

      {error && (
        <p className="mb-3 flex items-center justify-between gap-3 rounded-md bg-red-50 px-3 py-2 text-sm text-red-600">
          {error}
          <button
            type="button"
            onClick={refresh}
            className="font-medium underline"
          >
            Try again
          </button>
        </p>
      )}

      <div className="overflow-x-auto rounded-lg border border-slate-200">
        <table className="w-full min-w-[760px] text-left text-sm">
          <thead className="bg-blue-50/60 text-gray-800">
            <tr>
              <th className="px-4 py-3 font-semibold">#</th>
              <th className="px-4 py-3 font-semibold">Name</th>
              <th className="px-4 py-3 font-semibold">Email</th>
              <th className="px-4 py-3 font-semibold">Role</th>
              <th className="px-4 py-3 font-semibold">Status</th>
              <th className="px-4 py-3 font-semibold">Last Login</th>
              <th className="px-4 py-3 text-center font-semibold">Actions</th>
            </tr>
          </thead>

          <tbody
            className={twMerge(
              "divide-y divide-slate-100 transition-opacity",
              (loading || typing) && rows.length > 0 && "opacity-60",
            )}
          >
            {showSkeleton && (
              <tr>
                <td
                  colSpan={7}
                  className="px-4 py-10 text-center text-gray-500"
                >
                  Loading users...
                </td>
              </tr>
            )}

            {!loading && rows.length === 0 && !error && (
              <tr>
                <td
                  colSpan={7}
                  className="px-4 py-10 text-center text-gray-500"
                >
                  No users match your search. Clear the search or filters to see
                  everyone.
                </td>
              </tr>
            )}

            {rows.map((a, i) => (
              <tr key={a.id} className="hover:bg-slate-50/60">
                <td className="px-4 py-3 text-gray-700">{from + i}</td>
                <td className="px-4 py-3">
                  <div className="flex items-center gap-3">
                    {a.avatarUrl ? (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img
                        src={a.avatarUrl}
                        alt=""
                        className="h-8 w-8 shrink-0 rounded-full object-cover"
                      />
                    ) : (
                      <span
                        className={twMerge(
                          "flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-xs font-semibold",
                          avatarColor(a.fullName),
                        )}
                      >
                        {initials(a.fullName)}
                      </span>
                    )}
                    <span className="font-medium text-gray-900">
                      {a.fullName}
                    </span>
                  </div>
                </td>
                <td className="px-4 py-3 text-gray-700">{a.email}</td>
                <td className="px-4 py-3">
                  <RoleBadge role={a.role} />
                </td>
                <td className="px-4 py-3">
                  <StatusBadge active={a.isActive} />
                </td>
                <td className="whitespace-nowrap px-4 py-3 text-gray-700">
                  {formatLastLogin(a.lastSignIn)}
                </td>
                <td className="px-4 py-3">
                  <div className="flex items-center justify-center gap-2">
                    <button
                      type="button"
                      onClick={() => setEditing(a)}
                      disabled={busyId === a.id}
                      aria-label={`Edit ${a.fullName}`}
                      className="flex h-8 w-8 items-center justify-center rounded-lg border border-slate-200 bg-white text-blue-600 hover:bg-blue-50 disabled:opacity-50"
                    >
                      <Pencil className="h-4 w-4" />
                    </button>
                    <RowMenu
                      account={a}
                      disabled={busyId === a.id}
                      onToggleActive={() => toggleActive(a)}
                      onPasswordReset={() => resetPassword(a)}
                    />
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <div className="mt-4 flex flex-wrap items-center justify-between gap-3 text-sm text-gray-700">
        <p>
          {total === 0
            ? "Showing 0 users"
            : `Showing ${from}–${to} of ${total} ${total === 1 ? "user" : "users"}`}
        </p>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => setPage(page - 1)}
            disabled={page <= 1 || loading}
            aria-label="Previous page"
            className="flex h-8 w-8 items-center justify-center rounded-lg border border-slate-200 bg-white hover:bg-slate-50 disabled:opacity-40"
          >
            <ChevronLeft className="h-4 w-4" />
          </button>

          {pageWindow(page, pages).map((p) => (
            <button
              key={p}
              type="button"
              onClick={() => setPage(p)}
              disabled={loading}
              aria-current={p === page ? "page" : undefined}
              className={twMerge(
                "h-8 min-w-8 rounded-lg border px-2 text-sm font-medium",
                p === page
                  ? "border-blue-600 bg-blue-600 text-white"
                  : "border-slate-200 bg-white hover:bg-slate-50",
              )}
            >
              {p}
            </button>
          ))}

          <button
            type="button"
            onClick={() => setPage(page + 1)}
            disabled={page >= pages || loading}
            aria-label="Next page"
            className="flex h-8 w-8 items-center justify-center rounded-lg border border-slate-200 bg-white hover:bg-slate-50 disabled:opacity-40"
          >
            <ChevronRight className="h-4 w-4" />
          </button>
        </div>
      </div>

      {editing && (
        <EditAccountDialog
          key={editing.id}
          account={editing}
          onClose={() => setEditing(null)}
          onSaved={() => {
            setNotice({ kind: "ok", text: "Account updated." });
            refresh();
          }}
        />
      )}
    </section>
  );
}
