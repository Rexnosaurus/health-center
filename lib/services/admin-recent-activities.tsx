import "server-only";
import { cache } from "react";
import { createClient } from "@/lib/supabase/server";
import SupabaseDB from "@/lib/utils/db/SupabaseDB";
import type DatabaseInterface from "@/lib/utils/db/DatabaseInterface";
import { requireAdmin } from "@/lib/utils/ProfileCache";

interface AdminActivityRow {
    id: string;
    type: string;
    actor_id: string | null;
    actor_name: string | null;
    patient_id: number;
    patient_name: string;
    occurred_at: string;
}

export interface AdminActivity {
    id: string;
    type: string;
    actor: string;
    patientName: string;
    occurredAt: Date;
}

const VERB: Record<string, string> = {
    patient_registered: "registered",
    risk_assessment: "assessed",
    maternal_registration: "enrolled in maternal care",
    prenatal_visit: "recorded a prenatal visit for",
    delivery: "recorded a delivery for",
};

export const LABEL: Record<string, string> = {
    patient_registered: "Registration",
    risk_assessment: "Assessment",
    maternal_registration: "Maternal Care",
    prenatal_visit: "Prenatal Visit",
    delivery: "Delivery",
};

export const getAdminRecentActivities = cache(
    async (limit = 20): Promise<(AdminActivity & { message: string })[]> => {
        const me = await requireAdmin(); // refuse early; the RPC also checks
        const db: DatabaseInterface = new SupabaseDB(await createClient());

        const result = await db.rpc("get_admin_recent_activities", { p_limit: limit });
        if (result.error) {
            console.error("getAdminRecentActivities:", result.error);
            return [];
        }

        return ((result.data ?? []) as AdminActivityRow[]).map((r) => {
            const actor = r.actor_id === me.id ? "You" : r.actor_name ?? "Unknown";
            return {
                id: r.id,
                type: r.type,
                actor,
                patientName: r.patient_name,
                occurredAt: new Date(r.occurred_at),
                message: `${actor} ${VERB[r.type] ?? r.type} ${r.patient_name}`,
            };
        });
    },
);