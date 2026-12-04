import type { ReactNode } from "react";
import Link from "next/link";

interface ToolsCardProps {
  header: ReactNode;
  main: string;
  buttonText: string;
  buttonHref: string;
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
  buttonHref,
  buttonClassName = "",
  onButtonClick,
  icon,
  iconClassName = "h-16 w-16 opacity-20", // Scaled down icon from h-24 w-24
  className = "",
  colorTabClassName = "",
}: ToolsCardProps) {
  return (
    <div
      className={`relative isolate flex flex-row overflow-hidden rounded-md h-full ${className}`}
    >
      {icon && (
        <div
          aria-hidden
          className={`pointer-events-none absolute right-3 top-1/2 -z-10 -translate-y-1/2 [&>svg]:h-full [&>svg]:w-full ${iconClassName}`}
        >
          {icon}
        </div>
      )}

      <div
        className={`border-l min-w-1.5 rounded-[inherit] rounded-r-none ${colorTabClassName}`}
      />

      <div className="flex flex-col flex-1 max-w-[80%] p-3.5">
        <div className="text-xl font-semibold text-slate-900">{header}</div>
        <p className="text-xs text-slate-600 mt-1 mb-3">{main}</p>

        <Link
          href={buttonHref}
          onClick={onButtonClick}
          className={`inline-block w-fit h-fit px-2.5 py-1 rounded mt-auto hover:ring-1 hover:ring-black cursor-pointer text-xs underline-offset-2 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 ${buttonClassName}`}
        >
          {buttonText}
        </Link>
      </div>
    </div>
  );
}
