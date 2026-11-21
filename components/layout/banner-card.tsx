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
    <header className="relative w-full h-28 rounded-[16px] p-4 shrink-0 overflow-hidden flex items-center bg-gradient-to-r from-indigo-500 via-blue-500 to-pink-500">
      {img?.src && (
        <img
          src={img.src}
          alt={img.alt ?? ""}
          className={`absolute right-0 top-0 h-full w-1/2 object-cover object-center z-0 ${imgClassName}`}
        />
      )}

      <div
        className={`absolute inset-0 z-10 ${
          overlayColorClassName ||
          "bg-gradient-to-r from-indigo-500 via-blue-500 via-55% to-pink-500/35"
        }`}
      />

      <div className="relative z-20 flex items-center gap-3 text-white">
        {icon && <div className="shrink-0">{icon}</div>}

        <div>
          {header && <p className={`opacity-90 ${headerClassName}`}>{header}</p>}
          <p className={`${mainClassName}`}>{main}</p>
          {footer && <p className={`opacity-90 ${footerClassName}`}>{footer}</p>}
        </div>
      </div>
    </header>
  );
}
