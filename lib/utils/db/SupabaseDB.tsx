import { SupabaseClient } from "@supabase/supabase-js";
import DatabaseInterface from "./DatabaseInterface";

// WIP
// WILL BE USED TO REPLACE CURRENT SUPABASE DB ABSOLUTE RELIANCE

// Informal Documentation:
// Wrapper for supabase-js taht implements DatabaseInterface.
//
// Usage Guide:
// Instatiate the class and provide either a client-side or server-side
// Supabase Client (SupabaseClient).
// Done.
export default class SupabaseDB implements DatabaseInterface {
    private client: SupabaseClient;

    constructor(client: SupabaseClient) {
        this.client = client;
    }

    async insert(
        into: string,
        values: {key: string, value: unknown}[]
    ) {
        const { error } = await this.client
        .from(into)
        .insert(values);
    }

    async select(                                           // brother
        from:   string,
        select: string,
        eq?:    {column: string, value: unknown}[],         // Equal
        neq?:   {column: string, value: unknown}[],         // Not Equal
        gt?:    {column: string, value: unknown}[],         // Greater Than
        gte?:   {column: string, value: unknown}[],         // Greater Than or Equal
        lt?:    {column: string, value: unknown}[],         // Less Than
        lte?:   {column: string, value: unknown}[]          // Less Than or Equal
        // or?:    {column: string, value: unknown}[],      // Or | Needs to be SANITIZED.
    ) {
        let query = this.client
        .from(from)
        .select(select)

        if(eq) {
            for(const value of eq) {
                query = query.eq(value.column, value.value);
            }
        }
        if(neq) {
            for(const value of neq) {
                query = query.neq(value.column, value.value);
            }
        }
        if(gt) {
            for(const value of gt) {
                query = query.gt(value.column, value.value);
            }        }
        if(gte) {
            for(const value of gte) {
                query = query.gte(value.column, value.value);
            }
        }
        if(lt) {
            for(const value of lt) {
                query = query.lt(value.column, value.value);
            }        }
        if(lte) {
            for(const value of lte) {
                query = query.lte(value.column, value.value);
            }
        }

        /*
        REMOVED DURING DEVELOPMENT
        PLEASE ADD PROPER SANITATION BEFORE RE-IMPLEMENTING
        if(or) {
            for(const value of or) {
                query = query.or(value.column, value.value);
            }
        }
        */

        const { data, error } = await query;
        if(error) throw error;
        return data;
    }

    async update() {
        
    }

    async delete() {
        
    }
}