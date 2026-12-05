"use client";

import React from "react";

/* ------------------------------------------------------------------ */
/* Shared types & styles                                               */
/* ------------------------------------------------------------------ */

export type Option = {
  value: string;
  label: string;
};

const ROOT = "flex min-w-0 flex-col gap-1.5";

const LABEL = "text-xs font-medium uppercase leading-relaxed text-black/70";

const CONTROL = `
  box-border w-full min-w-0 max-w-full
  rounded-lg border bg-white
  text-sm text-slate-900
  outline-none transition-colors
  placeholder:text-slate-400
  hover:border-slate-400
  focus:ring-2
  disabled:cursor-not-allowed disabled:bg-slate-100
`;

const CONTROL_OK = "border-slate-300 focus:border-blue-500 focus:ring-blue-100";
const CONTROL_ERR = "border-red-500 focus:border-red-500 focus:ring-red-100";

// Inline error that floats just under the control (out of the layout flow), so
// showing it doesn't make the field taller or shift its neighbours. It wraps within
// the field's width, so it can never run past the edge of the card and get clipped.
function FieldError({ children }: { children: React.ReactNode }) {
  return (
    <span
      role="alert"
      className="pointer-events-none absolute left-0 top-full z-10 mt-0.5 w-max max-w-full whitespace-normal break-words text-xs normal-case leading-tight text-red-600"
    >
      {children}
    </span>
  );
}

const DISABLED_DIM =
  "pointer-events-none cursor-not-allowed select-none opacity-50";

// Full class names (not template-built) so Tailwind can see them.
const ACCENTS = {
  blue: {
    option:
      "hover:border-blue-400 hover:bg-blue-50 peer-checked:border-blue-600 peer-checked:bg-blue-600 peer-checked:text-white peer-focus-visible:ring-blue-300",
  },
  pink: {
    option:
      "hover:border-pink-400 hover:bg-pink-50 peer-checked:border-pink-600 peer-checked:bg-pink-600 peer-checked:text-white peer-focus-visible:ring-pink-300",
  },
} as const;

export type Accent = keyof typeof ACCENTS;

/* ------------------------------------------------------------------ */
/* Field: text / number / date / … input with optional inline error    */
/* ------------------------------------------------------------------ */

// Replaces the old `Field`, `ValidatedField`, `DateField` and the
// commented-out `Fields`. For dates just pass `type="date"` (and `max`/`min`).
// `label` is optional so a field can sit inside a <FieldGroup>, which supplies
// the shared label; pass `aria-label` in that case.
export function Field({
  label,
  className = "",
  inputClassName = "",
  error,
  ...props
}: {
  label?: string;
  className?: string;
  inputClassName?: string;
  error?: string;
} & Omit<React.InputHTMLAttributes<HTMLInputElement>, "className">) {
  return (
    <label className={`${ROOT} ${className}`}>
      {label && <span className={LABEL}>{label}</span>}

      {/* Error is absolutely positioned so it never changes the field's height. */}
      <div className="relative">
        <input
          {...props}
          aria-invalid={error ? true : undefined}
          className={`${CONTROL} h-10 px-3 ${error ? CONTROL_ERR : CONTROL_OK} ${inputClassName}`}
        />

        {error && <FieldError>{error}</FieldError>}
      </div>
    </label>
  );
}

/* ------------------------------------------------------------------ */
/* AreaField: multi-line text                                          */
/* ------------------------------------------------------------------ */

export function AreaField({
  label,
  className = "",
  inputClassName = "",
  error,
  ...props
}: {
  label?: string;
  className?: string;
  inputClassName?: string;
  error?: string;
} & Omit<React.TextareaHTMLAttributes<HTMLTextAreaElement>, "className">) {
  return (
    <label className={`${ROOT} ${className}`}>
      {label && <span className={LABEL}>{label}</span>}

      <div className="relative">
        <textarea
          {...props}
          aria-invalid={error ? true : undefined}
          className={`${CONTROL} resize-y px-3 py-2 ${error ? CONTROL_ERR : CONTROL_OK} ${inputClassName}`}
        />

        {error && <FieldError>{error}</FieldError>}
      </div>
    </label>
  );
}

/* ------------------------------------------------------------------ */
/* SelectField                                                         */
/* ------------------------------------------------------------------ */

// Replaces both `SelectField` and `Select_Field`.
export function SelectField({
  label,
  className = "",
  selectClassName = "",
  options,
  ...props
}: {
  label?: string;
  className?: string;
  selectClassName?: string;
  options: Option[];
} & Omit<React.SelectHTMLAttributes<HTMLSelectElement>, "className">) {
  return (
    <label className={`${ROOT} ${className}`}>
      {label && <span className={LABEL}>{label}</span>}

      {/* Native arrow is hidden and redrawn so it can sit inset from the edge. */}
      <div className="relative">
        <select
          {...props}
          className={`${CONTROL} ${CONTROL_OK} h-10 appearance-none pl-3 pr-10 ${selectClassName}`}
        >
          <option disabled hidden value="">
            --
          </option>

          {options.map((opt) => (
            <option key={opt.value} value={opt.value}>
              {opt.label}
            </option>
          ))}
        </select>

        <svg
          aria-hidden="true"
          viewBox="0 0 20 20"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
          className={`pointer-events-none absolute right-4 top-1/2 h-4 w-4 -translate-y-1/2 ${props.disabled ? "text-slate-400" : "text-slate-600"}`}
        >
          <path d="M5 8l5 5 5-5" />
        </svg>
      </div>
    </label>
  );
}

/* ------------------------------------------------------------------ */
/* RadioField                                                          */
/* ------------------------------------------------------------------ */

// Replaces both `RadioField` and `Radio_Field`. The selected colour is the
// only difference between the two pages: `accent="blue"` (default, PhilPEN)
// or `accent="pink"` (maternal).
export function RadioField({
  label,
  className = "",
  optionClassName = "",
  labelClassName = "",
  accent = "blue",
  options,
  value,
  ...props
}: {
  label?: string;
  className?: string;
  optionClassName?: string;
  labelClassName?: string;
  accent?: Accent;
  options: Option[];
} & Omit<React.InputHTMLAttributes<HTMLInputElement>, "className">) {
  const labelId = React.useId();

  return (
    <div
      role="radiogroup"
      aria-labelledby={label ? labelId : undefined}
      className={`${ROOT} ${className}`}
    >
      {label && (
        <span id={labelId} className={`${LABEL} ${labelClassName}`}>
          {label}
        </span>
      )}

      <div className="flex min-w-0 flex-wrap items-center gap-2">
        {options.map((opt) => (
          <label
            key={opt.value}
            className="relative min-w-0 max-w-full cursor-pointer"
          >
            <input
              {...props}
              type="radio"
              value={opt.value}
              checked={value === opt.value}
              className="peer sr-only"
            />

            <span
              className={`
                flex min-h-10 max-w-full
                items-center justify-center
                rounded-lg border border-slate-300
                bg-white px-3 py-2
                text-center text-sm font-medium
                leading-snug text-slate-700
                whitespace-normal break-words
                transition-all duration-200
                peer-focus-visible:ring-2
                peer-focus-visible:ring-offset-2
                peer-disabled:cursor-not-allowed peer-disabled:opacity-60
                ${ACCENTS[accent].option}
                ${optionClassName}
              `}
            >
              {opt.label}
            </span>
          </label>
        ))}
      </div>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* FieldGroup: one label over several controls (e.g. Sys / Dia)        */
/* ------------------------------------------------------------------ */

// Children are laid out in a row under a single label. Put unlabeled <Field>s
// inside (with placeholders + aria-labels). `disabled` disables every control
// inside and dims the group. `wrap` lets the controls wrap onto extra lines on
// narrow screens.
export function FieldGroup({
  label,
  className = "",
  disabled = false,
  wrap = false,
  children,
}: {
  label: string;
  className?: string;
  disabled?: boolean;
  wrap?: boolean;
  children: React.ReactNode;
}) {
  const labelId = React.useId();

  return (
    <fieldset
      disabled={disabled}
      aria-disabled={disabled}
      aria-labelledby={labelId}
      className={`m-0 min-w-0 border-0 p-0 transition-opacity ${ROOT} ${disabled ? DISABLED_DIM : ""} ${className}`}
    >
      <span id={labelId} className={LABEL}>
        {label}
      </span>
      <div className={`flex min-w-0 items-center gap-2 ${wrap ? "flex-wrap" : ""}`}>
        {children}
      </div>
    </fieldset>
  );
}

/* ------------------------------------------------------------------ */
/* DependentGroup                                                      */
/* ------------------------------------------------------------------ */

// Disables every input inside it (native <fieldset disabled>) and dims it.
export function DependentGroup({
  disabled,
  children,
}: {
  disabled: boolean;
  children: React.ReactNode;
}) {
  return (
    <fieldset
      disabled={disabled}
      aria-disabled={disabled}
      className={`m-0 min-w-0 border-0 p-0 transition-opacity ${disabled ? DISABLED_DIM : ""}`}
    >
      {children}
    </fieldset>
  );
}

/* ------------------------------------------------------------------ */
/* ComputedField                                                       */
/* ------------------------------------------------------------------ */

// Read-only display for auto-calculated values (e.g. screening results). It
// looks like a plain, flat read-out (dashed border, grey fill, no dropdown
// arrow) so it isn't mistaken for an editable select. Pass `options` to show a
// value's label instead of the raw value.
export function ComputedField({
  label,
  className = "",
  value,
  options,
  placeholder = "--",
}: {
  label?: string;
  className?: string;
  value: string;
  options?: Option[];
  placeholder?: string;
}) {
  const text = options?.find((opt) => opt.value === value)?.label ?? value;

  return (
    <label className={`${ROOT} ${className}`}>
      {label && <span className={LABEL}>{label}</span>}

      <output
        aria-live="off"
        className={`box-border flex min-h-10 w-full min-w-0 max-w-full items-center rounded-lg border border-dashed border-slate-300 bg-slate-100 px-3 py-1.5 text-sm leading-snug font-medium normal-case ${text ? "text-slate-700" : "text-slate-400"}`}
      >
        {text || placeholder}
      </output>
    </label>
  );
}
