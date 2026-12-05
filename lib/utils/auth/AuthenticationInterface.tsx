export type UserRole = "admin" | "midwife" | "bhw";

export interface Profile {
    id: string;
    full_name: string;
    role: UserRole;
    is_active: boolean;
    avatar_url: string | null;
}

export default interface AuthenticationInterface {
    login(username: string, password: string): Promise<void>;
    logout(): Promise<void>;
    getProfileData(): Promise<Profile | null>;
}