import AuthenticationInterface from './AuthenticationInterface';

export default class SupabaseAuth implements AuthenticationInterface {
    private client: SupabaseClient;

    constructor(client: SupabaseClient) {
        this.client = client;
    }

    async login(username: string, password: string) {
        let { error } = await this.client.auth.signInWithPassword({ email: username, password: password });
        if(error) throw error;
    }
}