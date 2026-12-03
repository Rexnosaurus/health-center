import type { ReactNode } from "react";
import Link from "next/link";

interface ToolsCardProps {
  header: ReactNode;
  main: string;
  buttonText: string;
  buttonHref: string; // ← new required prop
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
  iconClassName = "h-24 w-24 opacity-20",
  className = "",
  colorTabClassName = "",
}: ToolsCardProps) {
  return (
    <div
      className={`relative isolate flex flex-row overflow-hidden rounded-xl h-full ${className}`}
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
        className={`border-l min-w-2 rounded-[inherit] rounded-r-none ${colorTabClassName}`}
      />

      <div className="max-w-[80%] h-fit p-5">
        <div className="text-3xl font-semibold text-slate-900">{header}</div>
        <p className="text-sm text-slate-600">{main}</p>

        <Link
          href={buttonHref}
          onClick={onButtonClick}
          className={`inline-block w-fit h-fit px-3 py-1 rounded-3xl mt-2 hover:ring-1 hover:ring-black cursor-pointer text-s underline-offset-2 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 ${buttonClassName}`}
        >
          {buttonText}
        </Link>
      </div>
    </div>
  );
}