import Link from "next/link";
import {
    getRecentActivities,
    type Activity,
} from "@/lib/services/recent-activities";

const formatter = new Intl.DateTimeFormat("en-PH", {
    dateStyle: "medium",
    timeStyle: "short",
    timeZone: "Asia/Manila",
});

const TYPE_LABELS: Record<Activity["type"], string> = {
    risk_assessment: "Assessment",
    patient_registered: "Registration",
};

export default async function RecentActivities() {
    const activities = await getRecentActivities(10);

    if (activities.length === 0) {
        return (
            <p className="text-sm text-gray-500">You have no recent activity yet.</p>
        );
    }

    return (
        <div className="min-h-0 flex-1 overflow-y-auto">
            <table className="w-full text-sm">
                <thead className="sticky top-0 bg-white text-left text-gray-500">
                    <tr>
                        <th className="py-2 pr-4 font-medium">Activity</th>
                        <th className="py-2 pr-4 font-medium">Action</th>
                        <th className="py-2 font-medium">When</th>
                    </tr>
                </thead>
                <tbody className="divide-y">
                    {activities.map((a) => (
                        <tr key={a.id}>
                            <td className="py-2 pr-4">
                                <Link
                                    href={`/patients/${a.patientId}`}
                                    className="hover:underline"
                                >
                                    {a.message}
                                </Link>
                            </td>
                            <td className="py-2 pr-4">{TYPE_LABELS[a.type]}</td>
                            <td className="py-2 whitespace-nowrap text-gray-600">
                                {formatter.format(a.occurredAt)}
                            </td>
                        </tr>
                    ))}
                </tbody>
            </table>
        </div>
    );
}