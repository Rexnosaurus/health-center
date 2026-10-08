"use client";

import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";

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
  const isActive = (href: string) => 
    // net for link and link/sublink
    pathname === href;
    // pathname === href || pathname.startsWith(href + "/");
  return (
    <header className="w-full h-16 grid grid-cols-[1fr_auto_1fr] px-6 bg-[#E4E4E4] shadow-md">
      <div className="flex gap-3">
        <Image
          src="/logo.svg"
          alt="Logo"
          width={32}
          height={32}
        />
        <div className="flex flex-col justify-center">
          <span className="text-xs font-semibold">Barangay Gavino Maderan Health Center</span>
          <span className="text-xs text-gray-600">Maternal Care & PhilPEN Registry</span>
        </div>
      </div>

      <nav className="flex justify-center items-center">
        <ul className="flex gap-4 ">
          {links.map((link) =>
          (
            <li key={link.href}>
              <Link
                href={link.href}
                className={`block whitespace-nowrap px-3 py-1 rounded-lg text-sm text-center ${isActive(link.href)
                    ? "bg-sky-500 shadow-xl text-white"
                    : "bg-transparent text-black hover:bg-sky-100"
                  }`}
              >
                {link.label}
              </Link>
            </li>
          ))}
        </ul>
      </nav>

      <div className="flex items-center justify-end">
        {userSlot}
      </div>
    </header>
  );
} 