import "server-only";
import { cache } from "react";
import { createClient } from "@/lib/supabase/server";
import SupabaseDB from "@/lib/utils/db/SupabaseDB";
import type DatabaseInterface from "@/lib/utils/db/DatabaseInterface";

interface ActivityRow {
    id: string;
    type: "risk_assessment" | "patient_registered";
    patient_id: number;
    patient_name: string;
    occurred_at: string;
}

export interface Activity {
    id: string;
    type: ActivityRow["type"];
    message: string;
    patientId: number;
    occurredAt: Date;
}

interface DbError {
    message?: string;
    code?: string;
    details?: string;
    hint?: string;
}

export const getRecentActivities = cache(
    async (limit = 10): Promise<Activity[]> => {
        const db: DatabaseInterface = new SupabaseDB(await createClient());

        const result = await db.rpc("get_recent_activities", {
            p_limit: limit,
        });

        if (result.error) {
            const e = result.error as DbError;
            console.error("getRecentActivities:", {
                message: e.message,
                code: e.code,
                details: e.details,
                hint: e.hint,
            });
            return [];
        }

        return ((result.data ?? []) as ActivityRow[]).map((r) => ({
            id: r.id,
            type: r.type,
            message:
                r.type === "risk_assessment"
                    ? `You assessed ${r.patient_name}`
                    : `You registered ${r.patient_name}`,
            patientId: r.patient_id,
            occurredAt: new Date(r.occurred_at),
        }));
    },
);