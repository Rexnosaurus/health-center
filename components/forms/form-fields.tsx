"use client";

import React from "react";

type Option = {
  value: string;
  label: string;
};

export function Field({
  label,
  className = "",
  inputClassName = "",
  ...props
}: {
  label: string;
  className?: string;
  inputClassName?: string;
} & Omit<React.InputHTMLAttributes<HTMLInputElement>, "className">) {
  return (
    <label className={`flex min-w-0 w-full flex-col gap-1.5 ${className}`}>
      <span className="text-xs font-medium uppercase leading-relaxed text-black/70">
        {label}
      </span>

      <input
        {...props}
        className={`
                    box-border h-10 w-full min-w-0 max-w-full
                    rounded-lg border border-slate-300 bg-white
                    px-3 text-sm text-slate-900
                    outline-none transition-colors
                    placeholder:text-slate-400
                    hover:border-slate-400
                    focus:border-blue-500 focus:ring-2 focus:ring-blue-100
                    disabled:cursor-not-allowed disabled:bg-slate-100
                    ${inputClassName}
                `}
      />
    </label>
  );
}

export function AreaField({
  label,
  className = "",
  inputClassName = "",
  ...props
}: {
  label: string;
  className?: string;
  inputClassName?: string;
} & Omit<React.TextareaHTMLAttributes<HTMLTextAreaElement>, "className">) {
  return (
    <label className={`flex min-w-0 w-full flex-col gap-1.5 ${className}`}>
      <span className="text-xs font-medium uppercase leading-relaxed text-black/70">
        {label}
      </span>

      <textarea
        {...props}
        className={`
                    box-border w-full min-w-0 max-w-full
                    resize-y rounded-lg border border-slate-300 bg-white
                    px-3 py-2 text-sm text-slate-900
                    outline-none transition-colors
                    placeholder:text-slate-400
                    hover:border-slate-400
                    focus:border-blue-500 focus:ring-2 focus:ring-blue-100
                    disabled:cursor-not-allowed disabled:bg-slate-100
                    ${inputClassName}
                `}
      />
    </label>
  );
}

export function SelectField({
  label,
  className = "",
  selectClassName = "",
  options,
  ...props
}: {
  label: string;
  className?: string;
  selectClassName?: string;
  options: Option[];
} & Omit<React.SelectHTMLAttributes<HTMLSelectElement>, "className">) {
  return (
    <label className={`flex min-w-0 w-full flex-col gap-1.5 ${className}`}>
      <span className="text-xs font-medium uppercase leading-relaxed text-black/70">
        {label}
      </span>

      <select
        {...props}
        className={`
                    box-border h-10 w-full min-w-0 max-w-full
                    rounded-lg border border-slate-300 bg-white
                    px-3 text-sm text-slate-900
                    outline-none transition-colors
                    hover:border-slate-400
                    focus:border-blue-500 focus:ring-2 focus:ring-blue-100
                    disabled:cursor-not-allowed disabled:bg-slate-100
                    ${selectClassName}
                `}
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
    </label>
  );
}

export function RadioField({
  label,
  className = "",
  optionClassName = "",
  options,
  value,
  ...props
}: {
  label: string;
  className?: string;
  optionClassName?: string;
  options: Option[];
} & Omit<React.InputHTMLAttributes<HTMLInputElement>, "className">) {
  return (
    <fieldset
      className={`
                flex min-w-0 w-full flex-col gap-2
                ${className}
            `}
    >
      <legend className="w-full text-xs font-medium uppercase leading-relaxed text-black/70">
        {label}
      </legend>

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
                flex min-h-9 max-w-full
                items-center justify-center
                rounded-lg border border-slate-300
                bg-white px-3 py-2
                text-center text-sm font-medium
                leading-snug text-slate-700
                whitespace-normal break-words
                transition-all duration-                
                hover:border-blue-400 hover:bg-blue-                
                peer-checked:border-blue-600
                peer-checked:bg-blue-600
                peer-checked:text-              
                peer-focus-visible:ring-2
                peer-focus-visible:ring-blue-300
                peer-focus-visible:ring-offset-2
                ${optionClassName}
                            `}
            >
              {opt.label}
            </span>
          </label>
        ))}
      </div>
    </fieldset>
  );
}

export function DateField({
  label,
  className = "",
  inputClassName = "",
  ...props
}: {
  label: string;
  className?: string;
  inputClassName?: string;
} & Omit<React.InputHTMLAttributes<HTMLInputElement>, "className">) {
  return (
    <label className={`flex min-w-0 w-full flex-col gap-1.5 ${className}`}>
      <span className="text-xs font-medium uppercase leading-relaxed text-black/70">
        {label}
      </span>

      <input
        {...props}
        type="date"
        className={`
                    box-border h-10 w-full min-w-0 max-w-full
                    rounded-lg border border-slate-300 bg-white
                    px-3 text-sm text-slate-900
                    outline-none transition-colors
                    placeholder:text-slate-400
                    hover:border-slate-400
                    focus:border-blue-500 focus:ring-2 focus:ring-blue-100
                    disabled:cursor-not-allowed disabled:bg-slate-100
                    ${inputClassName}
                `}
      />
    </label>
  );
}