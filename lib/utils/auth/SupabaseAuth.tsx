import { SupabaseClient } from "@supabase/supabase-js";
import AuthenticationInterface, { Profile } from "./AuthenticationInterface";
import type DatabaseInterface from "../db/DatabaseInterface";
import SupabaseDB from "../db/SupabaseDB";

export default class SupabaseAuth implements AuthenticationInterface {
    private client: SupabaseClient;

    constructor(client: SupabaseClient) {
        this.client = client;
    }

    async login(username: string, password: string): Promise<void> {
        const { error } = await this.client.auth.signInWithPassword({
            email: username,
            password,
        });
        if (error) throw error;
    }

    async logout(): Promise<void> {
        await this.client.auth.signOut();
    }

    async getUserId(): Promise<string | undefined> {
        const { data: { user } } = await this.client.auth.getUser();
        return user?.id;
    }

    async getProfileData(): Promise<Profile | null> {
        const id = await this.getUserId();
        if (!id) return null;

        const db: DatabaseInterface = new SupabaseDB(this.client);
        const { data, error } = await db.select(
            "users",
            "id, full_name, role, is_active, avatar_url",
            [{ target: "id", operator: "eq", value: id }]
        );

        if (error) {
            console.error(error);
            return null;
        }

        const [profile] = (data ?? []) as Profile[];
        return profile ?? null;
    }

    async getProfile(): Promise<string> {
        return (await this.getProfileData())?.full_name ?? "";
    }
}