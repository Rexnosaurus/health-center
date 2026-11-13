import Card from "@/components/layout/card";
import Link from "next/link";
import RecentActivities from "@/components/dashboard/recent-activities";
import RiskAssessedCount from "@/components/dashboard/risk-assessed-count";
import MaternalCount from "@/components/dashboard/maternal-care-count";
import PatientCount from "@/components/dashboard/patients-count";
import { ListClock } from "lucide-react";
import { Suspense } from "react";

export default function Dashboard() { 
    return (
        <div className="w-full min-h-[calc(100vh-34px)] flex flex-col p-6 gap-4 overflow-hidden ">
            <header className="w-full bg-blue-200 h-28 rounded-[16px] p-4 shrink-0">
                <p>Welcome Back, </p>
            </header>

            <div className="grid flex-1 min-h-0 grid-cols-1 grid-rows-[1fr_1fr] md:grid-cols-[70%_minmax(0,1fr)] md:grid-rows-1 gap-4 overflow-hidden">
                <section>
                    <div className="grid min-h-0 grid-cols-2 md:grid-cols-4 content-start  md:grid-rows-1 gap-4 mb-4 rounded-[16px] p-4 bg-white border-2 border-gray-300">
                        <header className="col-span-2 md:col-span-4 font-bold text-xl">Quick Overview</header>

                        <Card
                            className="bg-blue-50 border-blue-300 border"
                            header="PhilPEN Registered"
                            main={<Suspense fallback={<span className="animate-pulse">…</span>}>
                                <RiskAssessedCount />
                            </Suspense>}
                            footer="View All →"
                            footerClassName="text-blue-800"
                            href=""
                            icon={null}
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
                            footerClassName="text-pink-800"
                            href=""
                            icon={null}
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
                            href=""
                            icon={null}
                            colorTabClassName="bg-green-400 border-green-300"
                        />
                        <Card
                            className="bg-yellow-50 border-yellow-300 border"
                            header="Analytics"
                            main="#"
                            footer="View Reports →"
                            footerClassName="text-yellow-800 text-nowrap"
                            href=""
                            icon={null}
                            colorTabClassName="bg-yellow-400 border-yellow-300"
                        />
                    </div>
                    <div className="grid min-h-0 gap-4 rounded-[16px] p-4 bg-white border-2 border-gray-300">
                        <div className="flex gap-2 text-nowrap overflow-hidden">
                            <ListClock /> <span>Recent Activities</span>
                        </div>
                        <div className="col-span-4">
                            <RecentActivities />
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
                    <div className="min-h-0 rounded-[16px] p-4 font-bold bg-white border-2 border-gray-300">
                        Announcement
                    </div>
                </aside>

            </div>
        </div>
    );
}
