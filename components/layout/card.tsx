import type { ReactNode } from "react";

interface CardProps {
    header: string;
    main: ReactNode;
    footer: string;
    footerClassName?: string;
    href: string;
    icon: { src: string; alt?: string } | null;
    className?: string;
    colorTabClassName?: string;
}

export default function Card({ 
    header,
    main,
    footer,
    footerClassName,
    href,
    icon,
    className = "",
    colorTabClassName = "",
}: CardProps) {
    return (
        <div className={`flex flex-row rounded-xl ${className}`}>
            {/* Left color tab */}
            <div className={`border-l min-w-2 rounded-[inherit] rounded-r-none ${colorTabClassName}`} />
            <div
            className={`grid grid-cols-2 items-center gap-4 p-5`} // ${className} rounded-xl border
            >
                {/* Col 1: Text */}
                <div>
                    <p className="text-sm text-slate-060 text-nowrap">{header}</p>
                    <p className="text-3xl font-semibold text-slate-900">{main}</p>
                    <a href={href}
                        className={`text-xs underline-offset-2 hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 ${footerClassName}`}>
                        {footer}
                    </a>
                </div>

                {/* Col 2: Icon */}
                <div className="flex justify-end">
                    {icon?.src && (
                        <img src={icon.src} alt={icon.alt ?? ""} className="h-8 w-8" />
                    )}
                </div>
            </div>
        </div>
    );
}