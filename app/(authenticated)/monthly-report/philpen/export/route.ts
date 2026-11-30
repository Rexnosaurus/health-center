import { getProfile } from "@/lib/utils/ProfileCache";
import { getPhilpenReportRows } from "@/lib/services/philpen-report";
import { buildPhilpenReport } from "@/lib/reports/philpen-report-xlsx";

export async function GET(request: Request) {
    let profile: Awaited<ReturnType<typeof getProfile>>;
    try {
        profile = await getProfile();
    } catch (e) {
        console.error("philpen export: profile lookup failed", e);
        return new Response("Service unavailable", { status: 503 });
    }
    
    if (!profile) {
        console.warn("philpen export: unauthenticated");
        return new Response("Unauthorized", { status: 401 });
    }
    if (!profile.is_active || profile.role !== "admin") {
        console.warn("philpen export: forbidden", {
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
        const rows = await getPhilpenReportRows(month);
        const label = new Date(`${month}-01T12:00:00Z`).toLocaleDateString("en-PH", {
            month: "long",
            year: "numeric",
            timeZone: "Asia/Manila",
        });
        const buffer = await buildPhilpenReport(rows, label);

        const bytes =
            buffer instanceof Uint8Array
                ? buffer
                : new Uint8Array(buffer as ArrayBuffer);

        return new Response(bytes, {
            headers: {
                "Content-Type": "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
                "Content-Disposition": `attachment; filename="philpen-report-${month}-exported-by-${profile.full_name}.xlsx"`,
                "Content-Length": String(bytes.byteLength),
                "Cache-Control": "private, no-store",
            },
        });
    } catch (e) {
        console.error("philpen export:", e);
        return new Response("Could not generate the report.", { status: 500 });
    }
}