import { getAdminRecentActivities, LABEL } from "@/lib/services/admin-recent-activities";

const formatter = new Intl.DateTimeFormat("en-PH", {
    dateStyle: "medium",
    timeStyle: "short",
    timeZone: "Asia/Manila",
});

export default async function AdminRecentActivities() {
    const activities = await getAdminRecentActivities(10);

    if (!activities.length) {
        return <p className="text-sm text-gray-500">No activity yet.</p>;
    }

    return (
        <div className="overflow-x-auto">
            <table className="w-full text-sm">
                <thead className="text-left text-gray-500">
                    <tr>
                        <th className="py-2 pr-4 font-normal">Activity</th>
                        <th className="py-2 pr-4 font-normal">Action</th>
                        <th className="py-2 font-normal">When</th>
                    </tr>
                </thead>
                <tbody>
                    {activities.map((a) => (
                        <tr key={a.id} className="border-t">
                            <td className="py-2 pr-4">{a.message}</td>
                            <td className="py-2 pr-4">{LABEL[a.type] ?? a.type}</td>
                            <td className="py-2 whitespace-nowrap">{formatter.format(a.occurredAt)}</td>
                        </tr>
                    ))}
                </tbody>
            </table>
        </div>
    );
}