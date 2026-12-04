"use client";

import { useActionState, useState } from "react";
import {
    createAnnouncementAction,
    type AnnouncementFormState,
} from "@/lib/actions/announcements";
import {
    Field,
    AreaField,
    SelectField,
    RadioField,
} from "@/components/forms/form-fields";

const initialState: AnnouncementFormState = { ok: false };

const TYPE_OPTIONS = [
    { value: "general", label: "General" },
    { value: "advisory", label: "Advisory" },
    { value: "reminder", label: "Reminder" },
];

const PUBLISH_OPTIONS = [
    { value: "now", label: "Publish now" },
    { value: "schedule", label: "Schedule" },
];

export default function AnnouncementForm() {
    const [state, formAction, pending] = useActionState(
        createAnnouncementAction,
        initialState,
    );
    const [publish, setPublish] = useState("now");

    return (
        <form
            action={formAction}
            key={state.ok ? "saved" : "form"}
            className="flex flex-col gap-4"
        >
            <Field label="Title" name="title" required maxLength={120} className="text-sm" inputClassName="w-full rounded-md border border-slate-300 font-normal"/>

            <AreaField label="Content" name="content" required maxLength={2000} rows={4}  className="text-sm" inputClassName="w-full rounded-md border border-slate-300 font-normal" />

            <SelectField
                label="Type"
                name="announcement_type"
                defaultValue="general"
                options={TYPE_OPTIONS}
            />

            <div className="flex gap-3">
                <Field label="Starts (optional)" name="starts_at" type="datetime-local" />
                <Field label="Ends (optional)" name="ends_at" type="datetime-local" />
            </div>

            <RadioField
                label="Publish"
                name="publish"
                options={PUBLISH_OPTIONS}
                value={publish}
                onChange={(e) => setPublish(e.target.value)}
            />

            {publish === "schedule" && (
                <Field label="Publish at" name="published_at" type="datetime-local" required />
            )}

            {state.error && <p className="text-sm text-red-600">{state.error}</p>}
            {state.ok && <p className="text-sm text-green-600">Announcement saved.</p>}

            <button
                type="submit"
                disabled={pending}
                className="self-end rounded-lg bg-blue-600 px-4 py-2 text-sm font-medium text-white disabled:opacity-50"
            >
                {pending ? "Saving…" : "Save"}
            </button>
        </form>
    );
}