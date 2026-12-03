"use client"

export default function PhilpenAnalyticsRoute() {
    return (
        <div className="bg-white border border-gray-300 rounded-xl p-5 shadow-sm">
            <h3 className="font-semibold text-gray-700">
                Philpen - Risk Assessment Analytics
            </h3>
            <div className="flex items-center gap-3 mt-4">
                <button className="bg-blue-600 text-white py-1 px-4 rounded-3xl"
                    onClick={() => {
                        window.location.href = "/philpen/analytics"
                    }}>
                    Go to analytics
                </button>
            </div>
        </div>
    )
}