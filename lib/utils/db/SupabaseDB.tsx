import { SupabaseClient } from "@supabase/supabase-js";

class SupabaseDB implements DatabaseInterface {
    // WIP
    // WILL BE USED TO REPLACE CURRENT SUPABASE DB ABSOLUTE RELIANCE
    private client: SupabaseClient;

    constructor(client: SupabaseClient) {
        this.client = client;
    }

    insert(queryParameters: Record<string, any>) {
        
    }

    select(queryParameters: Record<string, any>) {
        
    }

    update(queryParameters: Record<string, any>) {
        
    }

    delete(queryParameters: Record<string, any>) {
        
    }
}