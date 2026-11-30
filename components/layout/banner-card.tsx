import { ReactNode } from "react";

interface BannerCardProps {
    img?: { src: string; alt?: string } | null;
    imgClassName?: string;
    overlayColorClassName?: string;
    icon?: ReactNode;
    header?: string;
    headerClassName?: string;
    main: string;
    mainClassName?: string;
    footer?: string;
    footerClassName?: string;
}

export default function BannerCard({
    img,
    imgClassName = "",
    overlayColorClassName = "",
    icon,
    header,
    headerClassName = "",
    main,
    mainClassName = "",
    footer,
    footerClassName = "",
}: BannerCardProps) {
    return (
        <header className="relative flex flex-row w-full h-24 md:h-28 p-4 rounded-2xl items-center overflow-hidden
        bg-gradient-to-r from-indigo-500 via-blue-500 to-pink-500`
        ">
            {/* image aligned to right */}
            {img?.src && (
                <img
                    src={img.src}
                    alt={img.alt ?? ""}
                    className={`absolute right-0 object-center object-cove z-0 ${imgClassName}`}
                />
            )}

            {/* some image overlay */}
            
            <div
                className={`absolute inset-0 z-0 ${overlayColorClassName ||
                    "bg-gradient-to-r from-indigo-500 via-blue-500 via-55% to-pink-500/35"
                    }`}
            />
            

            {/* left side text */}
            
            <div className=" flex items-center gap-3 text-white">
                {icon && <div className="shrink-0 z-5 opacity-90">{icon}</div>}

                <div>
                    {header && <p className={`opacity-90 ${headerClassName} select-none`}>{header}</p>}
                    <p className={`${mainClassName} opacity-90 select-none`}>{main}</p>
                    {footer && <p className={`opacity-90 ${footerClassName} hidden lg:block select-none`}>{footer}</p>}
                </div>
            </div>
            


        </header>
    );
}
