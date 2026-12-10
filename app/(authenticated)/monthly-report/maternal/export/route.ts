import { getProfile } from "@/lib/utils/ProfileCache";
import { getMaternalReportRows } from "@/lib/services/maternal-report";
import { buildMaternalReport } from "@/lib/reports/maternal-report-xlsx";

export async function GET(request: Request) {
    let profile: Awaited<ReturnType<typeof getProfile>>;
    try {
        profile = await getProfile();
    } catch (e) {
        console.error("maternal export: profile lookup failed", e);
        return new Response("Service unavailable", { status: 503 });
    }

    if (!profile) {
        console.warn("maternal export: unauthenticated");
        return new Response("Unauthorized", { status: 401 });
    }
    if (!profile.is_active || profile.role !== "admin") {
        console.warn("maternal export: forbidden", {
            role: profile.role,
            is_active: profile.is_active,
        });
        return new Response("Forbidden", { status: 403 });
    }

    const month = new URL(request.url).searchParams.get("month") ?? "";
    if (!/^\d{4}-(0[1-9]|1[0-2])$/.test(month)) {
        return new Response("Invalid month. Use YYYY-MM.", { status: 400 });
    }

    try {
        const rows = await getMaternalReportRows(month);
        const label = new Date(`${month}-01T12:00:00Z`).toLocaleDateString("en-PH", {
            month: "long",
            year: "numeric",
            timeZone: "Asia/Manila",
        });

        const buffer = await buildMaternalReport(rows, label);
        const bytes =
            buffer instanceof Uint8Array
                ? buffer
                : new Uint8Array(buffer as ArrayBuffer);

        return new Response(bytes, {
            headers: {
                "Content-Type":
                    "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
                "Content-Disposition": `attachment; filename="maternal-${month}.xlsx"`,
                "Content-Length": String(bytes.byteLength),
                "Cache-Control": "private, no-store",
            },
        });
    } catch (e) {
        console.error("maternal export:", e);
        return new Response("Could not generate the report.", { status: 500 });
    }
}