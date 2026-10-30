import { createClient } from "../supabase/server";
import DatabaseInterface from "../utils/db/DatabaseInterface";
import SupabaseDB from "../utils/db/SupabaseDB";

export default class PhilPenHelpers {
    'use server';
    static async getPatient(id: number) {
        const supabase = createClient();
        const db: DatabaseInterface = new SupabaseDB(await supabase);

        const { data, error } = await (db as SupabaseDB).rpc('get_patient', {
            p_patient_id: id,
        });

        console.log(data)

        if (error) {
            console.log(error);
            return [];
        }

        return data ?? [];
    }

    'use server';
    static async patientList(limit: number) {
        const supabase = createClient();
        const db: DatabaseInterface = new SupabaseDB(await supabase);

        const { data: rdata, error: rerror } = await (db as SupabaseDB).rpc(
            "get_patients",
            {
                p_limit: limit,
                p_offset: 0,
            }
        );

        if (rerror) {
            console.log(rerror);
            return [];
        }

        return rdata ?? [];
    }
}