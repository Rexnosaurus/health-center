import Link from "next/link";
export default function MaternalCare() {
    return (
        <div className="min-h-screen w-full bg-pink-200 ">
            {/* test */}
            <Link href="/maternal-care/addpatient">
                <button className="p-2 rounded-full bg-pink-400 text-white">
                    add client
                </button>
            </Link>
        </div>
    );
}