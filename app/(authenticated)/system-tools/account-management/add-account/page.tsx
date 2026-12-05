"use client";

import { useState } from "react";
import { Info, Mail, RotateCcw, Shield, UserPlus, User, Plus } from "lucide-react";
import { twMerge } from "tailwind-merge";
import { createAccount } from "@/lib/actions/accounts";
import { ACCOUNT_ROLES } from "@/lib/services/use-accounts";

const FIELD =
  "flex items-center gap-2 rounded-lg border border-slate-300 bg-white px-3 py-2 focus-within:border-blue-500";
const INPUT = "w-full bg-transparent text-sm outline-none";
const LABEL = "flex flex-col gap-1 text-xs font-semibold uppercase text-gray-700";

const ROLE_LABEL: Record<string, string> = { admin: "Admin", midwife: "Midwife" , bhw: "Barangay Health Workers"};

export default function CreateAccountForm({ onCreated }: { onCreated?: () => void }) {
  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [role, setRole] = useState("");
  const [isActive, setIsActive] = useState(true);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);

  const reset = () => {
    setFullName("");
    setEmail("");
    setRole("");
    setIsActive(true);
    setError(null);
    setSuccess(null);
  };

  const submit = async () => {
    setError(null);
    setSuccess(null);

    if (!fullName.trim() || !email.trim() || !role) {
      setError("Full name, email address and role are required.");
      return;
    }

    setBusy(true);
    try {
      const result = await createAccount({ fullName, email, role, isActive });
      if (!result.ok) {
        setError(result.error);
        return;
      }
      setSuccess(`Account created. An invitation was sent to ${email.trim()}.`);
      setFullName("");
      setEmail("");
      setRole("");
      setIsActive(true);
      onCreated?.();
    } catch {
      setError("Something went wrong. Please try again.");
    } finally {
      setBusy(false);
    }
  };

  return (
    <section className="rounded-lg border border-slate-200 bg-white p-5">
      <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
        <h2 className="flex items-center gap-2 text-xl font-bold">
          <span className="flex h-8 w-8 items-center justify-center rounded-full bg-blue-600 text-white">
            <Plus className="h-5 w-5" />
          </span>
          Create New Account
        </h2>
        <p className="flex items-center gap-2 rounded-md bg-blue-50 px-3 py-1.5 text-xs text-gray-700">
        </p>
      </div>

      <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-4">
        <label className={LABEL}>
          <span>
            Full Name <span className="text-red-500">*</span>
          </span>
          <span className={FIELD}>
            <User className="h-4 w-4 text-gray-500" />
            <input
              value={fullName}
              onChange={(e) => setFullName(e.target.value)}
              placeholder="Enter full name"
              className={twMerge(INPUT, "font-normal normal-case")}
            />
          </span>
        </label>

        <label className={LABEL}>
          <span>
            Email Address <span className="text-red-500">*</span>
          </span>
          <span className={FIELD}>
            <Mail className="h-4 w-4 text-gray-500" />
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="user@domain.com"
              className={twMerge(INPUT, "font-normal normal-case")}
            />
          </span>
        </label>

        <label className={LABEL}>
          <span>
            Role <span className="text-red-500">*</span>
          </span>
          <span className={FIELD}>
            <Shield className="h-4 w-4 text-gray-500" />
            <select
              value={role}
              onChange={(e) => setRole(e.target.value)}
              className={twMerge(INPUT, "font-normal normal-case")}
            >
              <option value="">Select role</option>
              {ACCOUNT_ROLES.map((r) => (
                <option key={r} value={r}>
                  {ROLE_LABEL[r] ?? r}
                </option>
              ))}
            </select>
          </span>
        </label>

        <div className={LABEL}>
          <span>
            Status <span className="text-red-500">*</span>
          </span>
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

      {error && <p className="mt-3 text-sm text-red-600">{error}</p>}
      {success && <p className="mt-3 text-sm text-green-700">{success}</p>}

      <div className="mt-4 flex justify-end gap-3">
        <button
          type="button"
          onClick={reset}
          disabled={busy}
          className="inline-flex items-center gap-2 rounded-lg border border-blue-500 px-4 py-2 text-sm font-medium text-blue-600 hover:bg-blue-50 disabled:opacity-50"
        >
          <RotateCcw className="h-4 w-4" />
          Reset
        </button>
        <button
          type="button"
          onClick={submit}
          disabled={busy}
          className="inline-flex items-center gap-2 rounded-lg bg-blue-600 px-4 py-2 text-sm font-medium text-white hover:bg-blue-700 disabled:opacity-50"
        >
          <UserPlus className="h-4 w-4" />
          {busy ? "Creating..." : "Create Account"}
        </button>
      </div>
    </section>
  );
}
