"use client";

import Image from "next/image";
import Link from "next/link";
import {
  LayoutDashboard,
  Baby,
  HeartPulse,
  Users,
  FileBarChart,
  Bell,
  Settings,
} from "lucide-react";
import { usePathname } from "next/navigation";
import { ReactNode, useEffect, useState } from "react";
import Modal from "../shared/Modal";
import LineSeparator from "./LineSeparator";

//TO DO:
// Dropdown Menu at User-Card
// Dropdown Options (Profile(?), Settings, Logout)

type NavbarProps = {
  isAdmin: boolean;
  userSlot: ReactNode;
};

const links = [
  { href: "/dashboard", label: "Dashboard", icon: LayoutDashboard },
  { href: "/maternal-care", label: "Maternal Care", icon: Baby },
  { href: "/philpen", label: "PhilPEN", icon: HeartPulse },
  { href: "/all-patient", label: "All Patient", icon: Users },
];

const adminLinks = [
  { href: "/monthly-report", label: "Reports", icon: FileBarChart },
  { href: "/system-tools", label: "System Tools", icon: Settings },
];
export default function Navbar({ isAdmin, userSlot }: NavbarProps) {
  const pathname = usePathname();
  const [isOpen, setOpen] = useState(false);

  const navLinks = isAdmin ? [...links, ...adminLinks] : links;

  const isActive = (href: string) =>
    href === "/" ? pathname === "/" : pathname.startsWith(href);

  useEffect(() => {
    setOpen(false);
  }, [pathname]);

  const [notifOpened, setNotifOpened] = useState(false);

  return (
    <header className="sticky top-0 z-50 grid min-h-12 h-12 grid-cols-[1fr_auto_1fr] bg-[#fffbfb] px-6 shadow-md">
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
            <span className="text-xs font-semibold">
              Barangay Gavino Maderan Health Center
            </span>
            <span className="text-xs text-gray-600">
              Maternal Care & PhilPEN Registry
            </span>
          </div>
        </div>
      </Link>

      <nav className="flex w-full items-center">
        <ul className="hidden gap-1 lg:flex xl:gap-3">
          {navLinks.map((link) => {
            const Icon = link.icon;
            return (
              <li key={link.href}>
                <Link
                  href={link.href}
                  title={link.label}
                  className={`flex items-center justify-center gap-1.5 whitespace-nowrap rounded-lg px-2 py-1 text-center text-sm xl:px-3 
                    ${
                      isActive(link.href)
                        ? link.href.includes("maternal-care")
                          ? "bg-pink-100 border-b-2 border-pink-500 shadow-pink-500/50 shadow-md"
                          : "bg-blue-100 border-b-2 border-blue-500 shadow-blue-500/50 shadow-md"
                        : link.href.includes("maternal-care")
                          ? "bg-transparent text-black hover:bg-pink-50"
                          : "bg-transparent text-black hover:bg-sky-100"
                    }`}
                >
                  {Icon && <Icon className="h-4 w-4 shrink-0" />}
                  <span className="xl:inline">{link.label}</span>
                </Link>
              </li>
            );
          })}
        </ul>
      </nav>

      <div className="flex min-w-0 items-center justify-end pointer-event-auto gap-x-1.5">
        <div>
          <button onClick={() => setNotifOpened(true)}>
            <Bell className="stroke-1" />
          </button>

          <Modal
          state={notifOpened}
          stateSetter={setNotifOpened}
          >
            <div className="flex flex-col">
              <header>
                <h1 className="font-bold text-xl">
                  Notifications
                </h1>
              </header>
              
              <LineSeparator />

                <div>
                  drring drring
              </div>
            </div>
          </Modal>
        </div>
        
        {userSlot}
        <button
          onClick={() => setOpen((o) => !o)}
          aria-label="Toggle menu"
          aria-expanded={isOpen}
          className="relative h-10 w-10 shrink-0 rounded-lg lg:hidden [@media(hover:hover)]:hover:bg-sky-100 active:bg-sky-100"
        >
          <span
            className={`absolute left-2.5 top-[11px] h-0.5 w-5 rounded bg-black transition-transform duration-300 ${
              isOpen ? "translate-y-2 rotate-45" : "translate-y-0"
            }`}
          />
          <span
            className={`absolute left-2.5 top-[19px] h-0.5 w-5 rounded bg-black transition-opacity duration-300 ${
              isOpen ? "opacity-0" : "opacity-100"
            }`}
          />
          <span
            className={`absolute left-2.5 top-[27px] h-0.5 w-5 rounded bg-black transition-transform duration-300 ${
              isOpen ? "-translate-y-2 -rotate-45" : "translate-y-0"
            }`}
          />
        </button>
      </div>

      <ul
        className={`absolute inset-x-0 top-full max-h-[calc(100dvh-3rem)] overflow-y-auto overscroll-contain bg-white py-2 shadow-md transition-all duration-300 lg:hidden ${
          isOpen ? "visible opacity-100" : "invisible opacity-0"
        }`}
      >
        {navLinks.map((link) => {
          const Icon = link.icon;
          return (
            <li key={link.href}>
              <Link
                href={link.href}
                className={`flex justify-center text-center px-6 py-3 text-sm gap-1.5 ${
                  isActive(link.href)
                    ? "bg-sky-500 text-white"
                    : "text-black active:bg-sky-100 [@media(hover:hover)]:hover:bg-sky-100"
                }`}
              >
                {Icon && <Icon className="h-6 w-6 shrink-0 stroke-1" />}
                {link.label}
              </Link>
            </li>
          );
        })}
      </ul>
    </header>
  );
}
