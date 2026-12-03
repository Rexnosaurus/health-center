import type { ReactNode } from "react";

interface CardProps {
    header: string;
    main: ReactNode;
    footer: string;
    footerClassName?: string;
    href: string;
    //icon: { src: string; alt?: string } | null;
    icon: ReactNode;
    iconClassName?: string;
    className?: string;
    colorTabClassName?: string;
}

export default function Card({
    header,
    main,
    footer,
    footerClassName = "",
    href,
    icon,
    iconClassName = "h-24 w-24 opacity-20",
    className = "",
    colorTabClassName = "",
}: CardProps) {
    return (
        <div className={`relative isolate flex flex-row overflow-hidden rounded-xl ${className}`}>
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
            <div className={`border-l min-w-2 rounded-[inherit] rounded-r-none ${colorTabClassName}`} />

            {/* Texts */}
            <div className="py-2 px-3 md:p-5">
                <p className="text-sm text-slate-600">{header}</p>
                <p className="text-3xl font-semibold text-slate-900">{main}</p>
                <a
                    href={href}
                    className={`text-xs underline-offset-2 hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 ${footerClassName}`}
                >
                    {footer}
                </a>
            </div>
        </div>
    );
}