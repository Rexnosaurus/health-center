"use client";

import { useEffect, useState } from "react";
import { Mail, Shield, User, X } from "lucide-react";
import { twMerge } from "tailwind-merge";
import { updateAccount } from "@/lib/actions/accounts";
import { ACCOUNT_ROLES, type AccountRow } from "@/lib/services/use-accounts";

const FIELD =
  "flex items-center gap-2 rounded-lg border border-slate-300 bg-white px-3 py-2 focus-within:border-blue-500";
const INPUT = "w-full bg-transparent text-sm outline-none";
const LABEL = "flex flex-col gap-1 text-xs font-semibold uppercase text-gray-700";
const ROLE_LABEL: Record<string, string> = { admin: "Admin", midwife: "Midwife" , bhw: "Barangay Health Workers" };

export default function EditAccountDialog({
  account,
  onClose,
  onSaved,
}: {
  account: AccountRow;
  onClose: () => void;
  onSaved: () => void;
}) {
  const [fullName, setFullName] = useState(account.fullName);
  const [role, setRole] = useState<string>(account.role);
  const [isActive, setIsActive] = useState(account.isActive);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape" && !busy) onClose();
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [busy, onClose]);

  const save = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (!fullName.trim()) {
      setError("Full name is required.");
      return;
    }

    setBusy(true);
    try {
      const result = await updateAccount({ id: account.id, fullName, role, isActive });
      if (!result.ok) {
        setError(result.error);
        return;
      }
      onSaved();
      onClose();
    } catch {
      setError("Something went wrong. Please try again.");
    } finally {
      setBusy(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 px-4"
      onMouseDown={(e) => {
        if (e.target === e.currentTarget && !busy) onClose();
      }}
    >
      <form
        role="dialog"
        aria-modal="true"
        aria-labelledby="edit-account-title"
        onSubmit={save}
        className="w-full max-w-md rounded-2xl bg-white p-6 shadow-xl"
      >
        <div className="mb-5 flex items-center justify-between">
          <h2 id="edit-account-title" className="text-xl font-bold text-gray-900">
            Edit Account
          </h2>
          <button
            type="button"
            onClick={onClose}
            disabled={busy}
            aria-label="Close"
            className="rounded-md p-1 text-gray-500 hover:bg-slate-100 disabled:opacity-50"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="flex flex-col gap-4">
          <label className={LABEL}>
            <span>Full Name</span>
            <span className={FIELD}>
              <User className="h-4 w-4 text-gray-500" />
              <input
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                className={twMerge(INPUT, "font-normal normal-case")}
                autoFocus
              />
            </span>
          </label>

          <label className={LABEL}>
            <span>Email Address</span>
            <span className={twMerge(FIELD, "bg-slate-50")}>
              <Mail className="h-4 w-4 text-gray-500" />
              <input
                value={account.email}
                readOnly
                disabled
                className={twMerge(INPUT, "font-normal normal-case text-gray-500")}
              />
            </span>
          </label>

          <label className={LABEL}>
            <span>Role</span>
            <span className={FIELD}>
              <Shield className="h-4 w-4 text-gray-500" />
              <select
                value={role}
                onChange={(e) => setRole(e.target.value)}
                className={twMerge(INPUT, "font-normal normal-case")}
              >
                {ACCOUNT_ROLES.map((r) => (
                  <option key={r} value={r}>
                    {ROLE_LABEL[r] ?? r}
                  </option>
                ))}
              </select>
            </span>
          </label>

          <div className={LABEL}>
            <span>Status</span>
            <button
              type="button"
              role="switch"
              aria-checked={isActive}
              onClick={() => setIsActive((v) => !v)}
              className="flex items-center gap-3 py-1.5 text-sm font-medium normal-case text-gray-800"
            >
              <span
                className={twMerge(
                  "relative h-6 w-11 rounded-full transition-colors",
                  isActive ? "bg-blue-600" : "bg-gray-300",
                )}
              >
                <span
                  className={twMerge(
                    "absolute top-0.5 h-5 w-5 rounded-full bg-white shadow transition-all",
                    isActive ? "left-[22px]" : "left-0.5",
                  )}
                />
              </span>
              {isActive ? "Active" : "Inactive"}
            </button>
          </div>
        </div>

        {error && <p className="mt-4 text-sm text-red-600">{error}</p>}

        <div className="mt-6 flex justify-end gap-3">
          <button
            type="button"
            onClick={onClose}
            disabled={busy}
            className="rounded-lg border border-blue-500 px-4 py-2 text-sm font-medium text-blue-600 hover:bg-blue-50 disabled:opacity-50"
          >
            Cancel
          </button>
          <button
            type="submit"
            disabled={busy}
            className="rounded-lg bg-blue-600 px-4 py-2 text-sm font-medium text-white hover:bg-blue-700 disabled:opacity-50"
          >
            {busy ? "Saving..." : "Save Changes"}
          </button>
        </div>
      </form>
    </div>
  );
}
