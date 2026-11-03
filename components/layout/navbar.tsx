"use client";

import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";

//TO DO:
// Dropdown Menu at User-Card
// Dropdown Options (Profile(?), Settings, Logout)

const links = [
  { href: "/dashboard", label: "Dashboard" },
  { href: "/maternal-care", label: "Maternal Care" },
  { href: "/philpen", label: "PhilPEN" },
  { href: "/all-patient", label: "All Patient" },
  { href: "/monthly-report", label: "Monthly Reports" },
];

export default function Navbar({ userSlot }: { userSlot: React.ReactNode }) {
  const pathname = usePathname();
  const [isOpen, setOpen] = useState(false);

  const isActive = (href: string) => href === '/' ? pathname === '/' : pathname.startsWith(href);

  useEffect(() => {
    setOpen(false);
  }, [pathname]);

  return (
    <header className="sticky top-0 z-50 grid h-12 grid-cols-[1fr_auto_1fr] bg-[#fffbfb] px-6 shadow-md">
      <Link href={"/dashboard"} className="flex items-center">
        <div className="flex items-center gap-3">
          <Image
            src="/logo.svg"
            alt="Logo"
            width={32}
            height={32}
            className="h-8 w-8 shrink-0"
          />
          <div className="hidden xl:flex flex-col justify-center shrink-0">
            <span className="text-xs font-semibold">Barangay Gavino Maderan Health Center</span>
            <span className="text-xs text-gray-600">Maternal Care & PhilPEN Registry</span>
          </div>
        </div>
      </Link>

      <nav className="flex w-full items-center">
        <ul className="hidden gap-4 md:flex">
          {links.map((link) => (
            <li key={link.href}>
              <Link
                href={link.href}
                className={`block whitespace-nowrap rounded-lg px-3 py-1 text-center text-sm ${isActive(link.href)
                  ? "bg-sky-500 text-white shadow-xl" : "bg-transparent text-black hover:bg-sky-100"
                  }`}
              >
                {link.label}
              </Link>
            </li>
          ))}
        </ul>
      </nav>

      <div className="flex items-center justify-end pointer-event-auto">

        {userSlot}

        <button
          onClick={() => setOpen((o) => !o)}
          className="relative h-10 w-10 rounded-lg md:hidden [@media(hover:hover)]:hover:bg-sky-100 active:bg-sky-100"
        >
          <span
            className={`absolute left-2.5 top-[11px] h-0.5 w-5 rounded bg-black transition-transform duration-300 ${isOpen
              ? "translate-y-2 rotate-45" : "translate-y-0"}`}
          />
          <span
            className={`absolute left-2.5 top-[19px] h-0.5 w-5 rounded bg-black transition-opacity duration-300 ${isOpen
              ? "opacity-0" : "opacity-100"}`}
          />
          <span
            className={`absolute left-2.5 top-[27px] h-0.5 w-5 rounded bg-black transition-transform duration-300 ${isOpen
              ? "-translate-y-2 -rotate-45" : "translate-y-0"}`}
          />
        </button>
      </div>

      <ul
        className={`absolute inset-x-0 top-full bg-white py-2 shadow-md transition-all duration-300 md:hidden ${isOpen
          ? "visible opacity-100" : "invisible opacity-0"}`}
      >
        {links.map((link) => (
          <li key={link.href}>
            <Link
              href={link.href}
              className={`block text-center px-6 py-3 text-sm ${isActive(link.href)
                ? "bg-sky-500 text-white" : "text-black active:bg-sky-100 [@media(hover:hover)]:hover:bg-sky-100"
                }`}
            >
              {link.label}
            </Link>
          </li>
        ))}
      </ul>
    </header>
  );
}