"use client";

import { useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { Camera, Check, Lock, Pencil, Plus, Send, Settings, User } from "lucide-react";
import { twMerge } from "tailwind-merge";
import {
  requestPasswordChange,
  updateMyProfile,
  uploadAvatar,
} from "@/lib/actions/profile";
import type { Profile } from "@/lib/services/profile";

const ROLE_LABEL: Record<string, string> = { admin: "Administrator", midwife: "Midwife" };

const INPUT = "w-full rounded-lg border px-3 py-2 text-sm text-gray-900 outline-none";
const INPUT_VIEW = "border-transparent bg-violet-50/70";
const INPUT_EDIT = "border-slate-300 bg-white focus:border-violet-500";

const NAV = [
  { id: "profile", label: "Profile & Settings", icon: User },
  { id: "password", label: "Change Password", icon: Lock },
] as const;

const initials = (name: string) =>
  name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((w) => w[0])
    .join("")
    .toUpperCase() || "?";

// Crops to a centered square and shrinks to a 512px JPEG so uploads stay small.
async function toSquareJpeg(file: File, size = 512): Promise<Blob> {
  const bitmap = await createImageBitmap(file);
  const side = Math.min(bitmap.width, bitmap.height);

  const canvas = document.createElement("canvas");
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext("2d");
  if (!ctx) throw new Error("Canvas unavailable");

  ctx.fillStyle = "#fff"; // PNGs with transparency become white, not black
  ctx.fillRect(0, 0, size, size);
  ctx.drawImage(
    bitmap,
    (bitmap.width - side) / 2,
    (bitmap.height - side) / 2,
    side,
    side,
    0,
    0,
    size,
    size,
  );
  bitmap.close();

  return new Promise((resolve, reject) =>
    canvas.toBlob(
      (blob) => (blob ? resolve(blob) : reject(new Error("Encode failed"))),
      "image/jpeg",
      0.88,
    ),
  );
}

function Avatar({ name, url, className }: { name: string; url: string | null; className: string }) {
  if (url) {
    return (
      // eslint-disable-next-line @next/next/no-img-element
      <img
        src={url}
        alt={`${name}'s photo`}
        className={twMerge("rounded-full bg-violet-100 object-cover", className)}
      />
    );
  }
  return (
    <span
      aria-hidden
      className={twMerge(
        "flex items-center justify-center rounded-full bg-violet-100 font-semibold text-violet-700",
        className,
      )}
    >
      {initials(name)}
    </span>
  );
}

function Field({ label, htmlFor, children }: { label: string; htmlFor?: string; children: React.ReactNode }) {
  return (
    <div className="flex flex-col gap-1">
      <label htmlFor={htmlFor} className="text-xs font-semibold text-gray-700">
        {label}
      </label>
      {children}
    </div>
  );
}

export default function ProfileView({ profile: initial }: { profile: Profile }) {
  const router = useRouter();
  const fileRef = useRef<HTMLInputElement>(null);

  const [profile, setProfile] = useState(initial);
  const [active, setActive] = useState<(typeof NAV)[number]["id"]>("profile");

  const [editing, setEditing] = useState(false);
  const [draft, setDraft] = useState({ fullName: "", contactNumber: "", department: "" });
  const [saving, setSaving] = useState(false);
  const [profileError, setProfileError] = useState<string | null>(null);

  const [photoBusy, setPhotoBusy] = useState(false);
  const [photoError, setPhotoError] = useState<string | null>(null);

  const [requesting, setRequesting] = useState(false);
  const [passwordError, setPasswordError] = useState<string | null>(null);

  const goTo = (id: (typeof NAV)[number]["id"]) => {
    setActive(id);
    document.getElementById(id)?.scrollIntoView({ behavior: "smooth", block: "start" });
  };

  const startEdit = () => {
    setDraft({
      fullName: profile.fullName,
      contactNumber: profile.contactNumber ?? "",
      department: profile.department ?? "",
    });
    setProfileError(null);
    setEditing(true);
  };

  const saveProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editing) return;
    setProfileError(null);
    setSaving(true);
    try {
      const result = await updateMyProfile(draft);
      if (!result.ok) {
        setProfileError(result.error);
        return;
      }
      setProfile((p) => ({
        ...p,
        fullName: draft.fullName.trim(),
        contactNumber: draft.contactNumber.trim() || null,
        department: draft.department.trim() || null,
      }));
      setEditing(false);
      router.refresh();
    } catch {
      setProfileError("Something went wrong. Please try again.");
    } finally {
      setSaving(false);
    }
  };

  const pickPhoto = () => fileRef.current?.click();

  const onPhotoChosen = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = ""; // lets the same file be picked again
    if (!file) return;

    setPhotoError(null);
    if (!file.type.startsWith("image/")) {
      setPhotoError("Choose an image file (JPG, PNG or WebP).");
      return;
    }
    if (file.size > 10 * 1024 * 1024) {
      setPhotoError("Choose an image under 10 MB.");
      return;
    }

    setPhotoBusy(true);
    try {
      const blob = await toSquareJpeg(file);
      const body = new FormData();
      body.append("file", blob, "avatar.jpg");

      const result = await uploadAvatar(body);
      if (!result.ok) {
        setPhotoError(result.error);
        return;
      }
      setProfile((p) => ({ ...p, avatarUrl: result.url }));
      router.refresh(); // updates the photo in the header too
    } catch {
      setPhotoError("Couldn't read that image. Try a JPG, PNG or WebP file.");
    } finally {
      setPhotoBusy(false);
    }
  };

  const onRequestPassword = async () => {
    setPasswordError(null);
    setRequesting(true);
    try {
      const result = await requestPasswordChange();
      if (!result.ok) {
        setPasswordError(result.error);
        return;
      }
      setProfile((p) => ({ ...p, passwordRequestPending: true }));
    } catch {
      setPasswordError("Something went wrong. Please try again.");
    } finally {
      setRequesting(false);
    }
  };

  const inputClass = twMerge(INPUT, editing ? INPUT_EDIT : INPUT_VIEW);
  const pending = profile.passwordRequestPending;

  return (
    <div className="h-full overflow-y-auto p-6">
    <div className="mx-auto grid max-w-6xl grid-cols-1 gap-6 lg:grid-cols-[260px_1fr]">
      <input
        ref={fileRef}
        type="file"
        accept="image/png,image/jpeg,image/webp"
        className="hidden"
        onChange={onPhotoChosen}
      />

      {/* Sidebar */}
      <aside className="h-fit rounded-2xl border border-slate-200 bg-white p-5 lg:sticky lg:top-4">
        <div className="flex flex-col items-center gap-3 text-center">
          <div className="relative">
            <Avatar name={profile.fullName} url={profile.avatarUrl} className="h-28 w-28 text-3xl" />
            <button
              type="button"
              onClick={pickPhoto}
              disabled={photoBusy}
              aria-label="Change photo"
              className="absolute bottom-0 right-0 flex h-8 w-8 items-center justify-center rounded-full border-2 border-white bg-slate-800 text-white hover:bg-slate-700 disabled:opacity-50"
            >
              <Camera className="h-4 w-4" />
            </button>
          </div>
          <p className="text-lg font-bold text-gray-900">{profile.fullName}</p>
          <span className="rounded-full bg-violet-100 px-3 py-1 text-xs font-semibold text-violet-700">
            {ROLE_LABEL[profile.role] ?? profile.role}
          </span>
        </div>

        <nav aria-label="Profile sections" className="mt-6 flex flex-col gap-1">
          {NAV.map(({ id, label, icon: Icon }) => (
            <button
              key={id}
              type="button"
              onClick={() => goTo(id)}
              aria-current={active === id ? "true" : undefined}
              className={twMerge(
                "flex items-center gap-3 rounded-lg border-l-4 px-3 py-2.5 text-left text-sm font-medium",
                active === id
                  ? "border-violet-600 bg-violet-50 text-violet-700"
                  : "border-transparent text-gray-700 hover:bg-slate-50",
              )}
            >
              <Icon className="h-5 w-5" />
              {label}
            </button>
          ))}
        </nav>
      </aside>

      <div className="flex min-w-0 flex-col gap-6">
        {/* Banner */}
        <div className="relative overflow-hidden rounded-2xl bg-gradient-to-r from-blue-500 via-indigo-500 to-violet-500 px-8 py-7 text-white">
          <div className="relative z-10 flex items-center gap-5">
            <Settings className="h-14 w-14 shrink-0" strokeWidth={1.5} />
            <div>
              <h1 className="text-2xl font-bold sm:text-3xl">Profile & Account Settings</h1>
              <p className="text-sm text-white/90">Manage your profile information and account security.</p>
            </div>
          </div>
          <div aria-hidden className="pointer-events-none absolute -right-8 -top-10 h-44 w-44 rounded-full bg-white/10" />
          <div aria-hidden className="pointer-events-none absolute bottom-3 right-12 flex h-20 w-20 items-center justify-center rounded-full bg-white/15">
            <Plus className="h-10 w-10 text-white/80" strokeWidth={2.5} />
          </div>
        </div>

        {/* Basic information */}
        <section id="profile" className="scroll-mt-4 rounded-2xl border border-slate-200 bg-white p-6">
          <div className="mb-5 flex items-center justify-between gap-3">
            <h2 className="flex items-center gap-2 text-lg font-bold text-gray-900">
              <User className="h-5 w-5 text-violet-600" />
              Basic Information
            </h2>
            {!editing && (
              <button
                type="button"
                onClick={startEdit}
                className="inline-flex items-center gap-2 rounded-full bg-slate-100 px-4 py-2 text-sm font-medium text-gray-800 hover:bg-slate-200"
              >
                <Pencil className="h-4 w-4" />
                Edit Profile
              </button>
            )}
          </div>

          <form onSubmit={saveProfile}>
            <div className="flex flex-col gap-6 md:flex-row">
              <div className="flex shrink-0 flex-col items-center gap-3 md:w-48">
                <Avatar name={profile.fullName} url={profile.avatarUrl} className="h-36 w-36 text-4xl" />
                <button
                  type="button"
                  onClick={pickPhoto}
                  disabled={photoBusy}
                  className="rounded-full bg-violet-100 px-4 py-1.5 text-sm font-medium text-violet-700 hover:bg-violet-200 disabled:opacity-50"
                >
                  {photoBusy ? "Uploading..." : "Change Photo"}
                </button>
                {photoError && <p className="text-center text-xs text-red-600">{photoError}</p>}
              </div>

              <div className="grid flex-1 grid-cols-1 gap-4 sm:grid-cols-2">
                <Field label="Full Name" htmlFor="fullName">
                  <input
                    id="fullName"
                    value={editing ? draft.fullName : profile.fullName}
                    onChange={(e) => setDraft((d) => ({ ...d, fullName: e.target.value }))}
                    readOnly={!editing}
                    className={inputClass}
                  />
                </Field>

                <Field label="Contact Number" htmlFor="contactNumber">
                  <input
                    id="contactNumber"
                    type="tel"
                    value={editing ? draft.contactNumber : (profile.contactNumber ?? "")}
                    onChange={(e) => setDraft((d) => ({ ...d, contactNumber: e.target.value }))}
                    readOnly={!editing}
                    placeholder={editing ? "+63 912 345 6789" : "Not set"}
                    className={inputClass}
                  />
                </Field>

                <Field label="Email Address" htmlFor="email">
                  <input
                    id="email"
                    value={profile.email}
                    readOnly
                    className={twMerge(INPUT, INPUT_VIEW, "text-gray-600")}
                  />
                </Field>

                <Field label="Department / Office" htmlFor="department">
                  <input
                    id="department"
                    value={editing ? draft.department : (profile.department ?? "")}
                    onChange={(e) => setDraft((d) => ({ ...d, department: e.target.value }))}
                    readOnly={!editing}
                    placeholder={editing ? "e.g. Health Services" : "Not set"}
                    className={inputClass}
                  />
                </Field>

                <Field label="Role">
                  <span className="inline-flex w-fit rounded-full bg-violet-100 px-3 py-1.5 text-sm font-medium text-violet-700">
                    {ROLE_LABEL[profile.role] ?? profile.role}
                  </span>
                </Field>

                <Field label="Account Status">
                  <span
                    className={twMerge(
                      "inline-flex w-fit items-center gap-1.5 rounded-full px-3 py-1.5 text-sm font-medium",
                      profile.isActive ? "bg-green-50 text-green-700" : "bg-slate-100 text-slate-600",
                    )}
                  >
                    <span
                      className={twMerge(
                        "h-2 w-2 rounded-full",
                        profile.isActive ? "bg-green-500" : "bg-slate-400",
                      )}
                    />
                    {profile.isActive ? "Active" : "Inactive"}
                  </span>
                </Field>
              </div>
            </div>

            {editing && (
              <>
                <p className="mt-5 text-xs text-gray-500">
                  Email, role and status are managed by an administrator.
                </p>
                {profileError && <p className="mt-3 text-sm text-red-600">{profileError}</p>}
                <div className="mt-4 flex justify-end gap-3">
                  <button
                    type="button"
                    onClick={() => setEditing(false)}
                    disabled={saving}
                    className="rounded-full border border-violet-500 px-5 py-2 text-sm font-medium text-violet-700 hover:bg-violet-50 disabled:opacity-50"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    disabled={saving}
                    className="rounded-full bg-violet-600 px-5 py-2 text-sm font-medium text-white hover:bg-violet-700 disabled:opacity-50"
                  >
                    {saving ? "Saving..." : "Save Changes"}
                  </button>
                </div>
              </>
            )}
          </form>
        </section>

        {/* Change password */}
        <section id="password" className="scroll-mt-4 rounded-2xl border border-slate-200 bg-white p-6">
          <h2 className="flex items-center gap-2 text-lg font-bold text-gray-900">
            <Lock className="h-5 w-5 text-violet-600" />
            Change Password
          </h2>
          <p className="mt-1 text-sm text-gray-600">
            Request a password change to keep your account secure. An administrator will email you a reset link.
          </p>

          <button
            type="button"
            onClick={onRequestPassword}
            disabled={requesting || pending}
            className="mt-4 inline-flex items-center gap-2 rounded-full bg-violet-600 px-5 py-2.5 text-sm font-medium text-white hover:bg-violet-700 disabled:opacity-60"
          >
            {pending ? <Check className="h-4 w-4" /> : <Send className="h-4 w-4" />}
            {requesting ? "Sending request..." : pending ? "Request sent" : "Request Password Change"}
          </button>

          {pending && (
            <p role="status" className="mt-3 text-sm text-gray-600">
              Your request is waiting for an administrator. The reset link will arrive at {profile.email}.
            </p>
          )}
          {passwordError && <p className="mt-3 text-sm text-red-600">{passwordError}</p>}
        </section>
      </div>
    </div>
    </div>
  );
}
