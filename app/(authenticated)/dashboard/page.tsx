import Card from "@/components/layout/card";
import Link from "next/link";
import RiskAssessedCount from "@/components/dashboard/risk-assessed-count";
import MaternalCount from "@/components/dashboard/maternal-care-count";
import PatientCount from "@/components/dashboard/patients-count";
import RecentActivities from "@/components/dashboard/recent-activities";
import AnnouncementsList from "@/components/announcement/announcement-list";

import {
  ListClock,
  Megaphone,
  LineChartIcon,
  Baby,
  HeartPulse,
  Users,
  FileBarChart,
} from "lucide-react";
import { Suspense } from "react";
import { getProfile } from "@/lib/utils/ProfileCache";

import AdminRecentActivities from "@/components/dashboard/admin-recent-activities";

async function ActivitiesPanel() {
  const profile = await getProfile();
  const isAdmin = profile?.role === "admin" && profile.is_active;
  return isAdmin ? <AdminRecentActivities /> : <RecentActivities />;
}
async function WelcomeName() {
  const profile = await getProfile();
  return <p className="font-bold text-xl">{profile?.full_name ?? ""}</p>;
}

export default function Dashboard() {

    return (
        <div className="w-full bg-gradient-to-t from-blue-200 to-white min-h-[calc(100vh-34px)] flex flex-col p-6 gap-4 overflow-hidden">

            <header className="relative w-full h-24 md:h-28 rounded-[16px] px-3 py-1 md:p-4 shrink-0 overflow-hidden flex items-center bg-gradient-to-r from-indigo-500 via-blue-500 to-pink-500">
                <img
                    src="/static/maderan-card.png"
                    alt=""
                    className="absolute right-0 top-0 h-full w-1/2 object-cover object-center z-0"
                />
                <div className="absolute inset-0 bg-gradient-to-r from-indigo-500 via-blue-500 via-55% to-pink-500/35 z-10" />
                <div className="relative z-20 text-white">
                    <p className="font-semibold text-lg">Welcome Back,</p>
                    <Suspense fallback={<div className="h-6 w-32 animate-pulse rounded bg-white/30" />}>
                        <WelcomeName />
                    </Suspense>
                </div>
            </header>



      <div className="grid flex-1 min-h-0 grid-cols-1 grid-rows-[1fr_1fr] md:grid-cols-[70%_minmax(0,1fr)] md:grid-rows-1 gap-4 overflow-hidden">
        <section>
          <div className="grid min-h-0 grid-cols-2 md:grid-cols-4 content-start  md:grid-rows-1 gap-4 mb-4 rounded-[16px] p-4 bg-white border-2 border-gray-300">
            <header className="flex gap-1.5 items-center col-span-2 md:col-span-4 font-bold text-xl">
              <LineChartIcon className="h-5 w-5 shrink-0" />
              <p>Quick Overview</p>
            </header>

                        <Card
                            className="bg-blue-50 border-blue-300 border"
                            header="PhilPEN Registered"
                            main={
                                <Suspense fallback={<span className="animate-pulse">…</span>}>
                                    <RiskAssessedCount />
                                </Suspense>
                                }
                            footer="View All →"
                            footerClassName="text-blue-800"
                            href="/philpen"
                            icon={<HeartPulse className="stroke-1 stroke-blue-400" />}
                            iconClassName="h-24 w-24 opacity-30"
                            colorTabClassName="bg-blue-400 border-blue-300"
                        />
                        <Card
                            className="bg-pink-50 border-pink-300 border"
                            header="Maternal Care Patients"
                            main={
                                <Suspense fallback={<span className="animate-pulse">…</span>}>
                                    <MaternalCount />
                                </Suspense>
                            }
                            footer="View All →"
                            footerClassName="text-pink-800 "
                            href="/maternal-care"
                            icon={<Baby className="stroke-1 stroke-pink-400" />}
                            iconClassName="h-24 w-24 opacity-30 "
                            colorTabClassName="bg-pink-400 border-pink-300"
                        />
                        <Card
                            className="bg-green-50 border-green-300 border"
                            header="Total Patients"
                            main={
                                <Suspense fallback={<span className="animate-pulse">…</span>}>
                                    <PatientCount />
                                </Suspense>}
                            footer="View All →"
                            footerClassName="text-green-800"
                            href="/all-patient"
                            icon={<Users className="stroke-1 stroke-green-500" />}
                            colorTabClassName="bg-green-400 border-green-300"
                        />
                        <Card
                            className="bg-yellow-50 border-yellow-300 border"
                            header="Analytics"
                            main="#"
                            footer="View Reports →"
                            footerClassName="text-yellow-800 text-nowrap"
                            href="/analytics"
                            icon={<FileBarChart className=" stroke-1 stroke-yellow-500" />}
                            colorTabClassName="bg-yellow-400 border-yellow-300"
                        />
                    </div>
                    <div className="grid min-h-0 gap-4 rounded-[16px] p-4 bg-white border-2 border-gray-300">
                        <div className="flex gap-2 w-full col-span-4">
                            <ListClock /> <span className="font-bold">Recent Activities</span>
                        </div>
                        <div className="col-span-4">
                            <Suspense fallback={<div className="h-24 animate-pulse rounded-lg bg-gray-200" />}>
                                <ActivitiesPanel />
                            </Suspense>
                        </div>

                    </div>
                </section>
                <aside className="space-y-4">
                    <div className="hidden md:block rounded-[16px] p-4 bg-white border-2 border-gray-300">
                        <h1 className="mb-2 font-bold">Quick Actions</h1>
                        <div className="space-y-2 text-sm ">
                            <Link
                                href="/maternal-care/addpatient"
                                className="block w-full bg-purple-100 py-2 px-2 rounded-[8px]"
                            >
                                Add Patient | Maternal Care
                            </Link>
                            <Link
                                href="/philpen/addpatient"
                                className="block w-full bg-blue-100 py-2 px-2 rounded-[8px]"
                            >
                                Add Patient | PhilPEN
                            </Link>
                            <Link
                                href="/monthly-report"
                                className="block w-full bg-yellow-100 py-2 px-2 rounded-[8px]"
                            >
                                Generate Monthly Report
                            </Link>
                        </div>
                    </div>
                    <div className="flex min-h-0 items-center gap-2 rounded-[16px] p-4 font-bold bg-white border-2 border-gray-300">
                        <Megaphone className="h-5 w-5 shrink-0" />
                        <span>Announcements</span>
                    </div>
                </aside>

            </div>
        </div>
    );
}
