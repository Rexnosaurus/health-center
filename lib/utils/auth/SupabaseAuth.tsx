import AuthenticationInterface from './AuthenticationInterface';
import { SupabaseClient } from '@supabase/supabase-js';
import DatabaseInterface from '../db/DatabaseInterface';
import SupabaseDB from '../db/SupabaseDB';

export default class SupabaseAuth implements AuthenticationInterface {
    private client: SupabaseClient;

    constructor(client: SupabaseClient) {
        this.client = client;
    }

    async login(username: string, password: string) {
        const { error } = await this.client.auth.signInWithPassword({ email: username, password: password });
        if(error) throw error;
    }

    async logout(): Promise<void> {
        this.client.auth.signOut();
    }

    async getProfilePromise() {
        return this.client.auth.getUser();
    }

    async getProfile(): Promise<string> {
        console.log(await this.getUserId());
        const db: DatabaseInterface = new SupabaseDB(this.client);
        const { data, error } = await db.select(
            "users",
            "full_name",
            [{
                target: "id",
                operator: "eq",
                value: await this.getUserId()
            }]
        )

        if(error) console.log(error)
        const [{ full_name: ret } = {}] = (data ?? []) as { full_name: string }[];
        console.log(ret);
        return ret as unknown as string;
    }

    async getUserId() {
        const { data: { session }} = await this.client.auth.getSession();
        if(session) {
            return session.user.id;
        }
    }
}