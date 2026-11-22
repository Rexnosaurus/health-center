import type { ReactNode } from "react";

interface ToolsCardProps {
  header: ReactNode;
  main: string;
  buttonText: string;
  buttonClassName?: string;
  onButtonClick?: () => void;
  icon: ReactNode;
  iconClassName?: string;
  className?: string;
  colorTabClassName?: string;
}

export default function ToolsCard({
  header,
  main,
  buttonText,
  buttonClassName = "",
  onButtonClick,
  icon,
  iconClassName = "h-24 w-24 opacity-20",
  className = "",
  colorTabClassName = "",
}: ToolsCardProps) {
  return (
    <div
      className={`relative isolate flex flex-row overflow-hidden rounded-xl ${className}`}
    >
      {/* Background icon always behind */}
      {icon && (
        <div
          aria-hidden
          className={`pointer-events-none absolute right-3 top-1/2 -z-10 -translate-y-1/2 [&>svg]:h-full [&>svg]:w-full ${iconClassName}`}
        >
          {icon}
        </div>
      )}

      {/* Left color tab */}
      <div
        className={`border-l min-w-2 rounded-[inherit] rounded-r-none ${colorTabClassName}`}
      />

      {/* Texts */}
      <div className="p-5">
        <div className="text-3xl font-semibold text-slate-900">{header}</div>
        <p className="text-sm text-slate-600 text-nowrap">{main}</p>

        <button
          type="button"
          onClick={onButtonClick}
          className={`mt-2 cursor-pointer text-xs underline-offset-2 hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 ${buttonClassName}`}
        >
          {buttonText}
        </button>
      </div>
    </div>
  );
}
