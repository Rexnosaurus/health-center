import Link from "next/link";

export default async function AdminQuickActions() {
  return (
    <div className="hidden md:block bg-white p-4  rounded-lg border border-slate-200">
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
  );
}
