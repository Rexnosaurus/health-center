"use client";

import Image from "next/image";
import { createClient } from "@/lib/supabase/client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { Eye, EyeOff } from "lucide-react";
import SupabaseAuth from "@/lib/utils/auth/SupabaseAuth";
import AuthenticationInterface from "@/lib/utils/auth/AuthenticationInterface";
import Link from "next/link";

const DEACTIVATED_MESSAGE =
  "Your account has been deactivated. Please contact an administrator.";

// Only these reasons are ever displayed (whitelist, so a crafted URL
// can't put arbitrary text on the page).
const REASON_MESSAGES: Record<string, string> = {
  deactivated: DEACTIVATED_MESSAGE,
  session: "Your session has ended. Please log in again.",
};

/** Turn Supabase/Auth errors into safe, friendly messages. */
function friendlyError(err: unknown): string {
  const msg = err instanceof Error ? err.message.toLowerCase() : "";

  if (msg.includes("banned") || msg.includes("deactivated")) {
    return DEACTIVATED_MESSAGE;
  }
  if (msg.includes("invalid login credentials")) {
    // Same message for a wrong email and a wrong password (no account probing)
    return "Incorrect email or password.";
  }
  if (msg.includes("email not confirmed")) {
    return "Please confirm your email address before logging in.";
  }
  if (msg.includes("rate limit") || msg.includes("too many")) {
    return "Too many attempts. Please wait a few minutes and try again.";
  }
  return "We couldn't log you in. Please try again.";
}

export default function Home() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);

  const [showPassword, setShowPassword] = useState(false);

  const router = useRouter();

  // Message sent by the session guard, e.g. /login?reason=deactivated
  useEffect(() => {
    const reason = new URLSearchParams(window.location.search).get("reason");
    if (reason && REASON_MESSAGES[reason]) setNotice(REASON_MESSAGES[reason]);
  }, []);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    if (isLoading) return; // ignore double submits

    const supabase = createClient();
    const auth: AuthenticationInterface = new SupabaseAuth(supabase);

    setIsLoading(true);
    setError(null);
    setNotice(null);

    try {
      await auth.login(email.trim().toLowerCase(), password); // throws on failure

      // Second check: the account must still be ACTIVE. Fails closed: if we
      // can't confirm it, the user is signed out again.
      const { data: userData } = await supabase.auth.getUser();
      const userId = userData.user?.id;

      const { data: profile, error: profileError } = userId
        ? await supabase
            .from("users")
            .select("is_active")
            .eq("id", userId)
            .maybeSingle()
        : { data: null, error: new Error("No user") };

      if (profileError || !profile) {
        await supabase.auth.signOut();
        throw new Error("profile check failed");
      }
      if (profile.is_active === false) {
        await supabase.auth.signOut();
        throw new Error("deactivated");
      }

      router.push("/dashboard");
      router.refresh();
    } catch (error: unknown) {
      setError(friendlyError(error));
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <main className="flex min-h-screen flex-col items-center justify-center bg-gray-100 px-4 animate-fade-in">
      <div className="w-full max-w-md rounded-2xl bg-white p-8 shadow-lg">
        {/* Logo and Health Center Name */}
        <div className="mb-6 flex items-center gap-3">
          <Image
            src="/logo.svg"
            alt="Health Center Logo"
            width={56}
            height={56}
          />

          <div className="flex flex-col">
            <h1 className="text-sm font-bold leading-tight text-gray-900">
              Barangay Gavino Maderan Health Center
            </h1>

            <p className="text-xs text-gray-600">
              Maternal Care & PhilPEN Registry
            </p>
          </div>
        </div>

        {/* Login */}
        <div className="pb-5">
          <h2 className="text-xl font-bold text-gray-900">Log In</h2>
          <p className="text-sm text-gray-600">
            For registered barangay midwives.
          </p>
        </div>

        {/* Notice from the session guard (deactivated / session ended) */}
        {notice && (
          <p
            role="status"
            className="mb-4 rounded-lg bg-amber-50 px-3 py-2 text-sm text-amber-800"
          >
            {notice}
          </p>
        )}

        <form onSubmit={handleLogin}>
          <div className="flex flex-col gap-6">
            {/* Email */}
            <div className="grid gap-2">
              <Label htmlFor="email" className="text-gray-900">
                Email
              </Label>

              <Input
                id="email"
                type="email"
                autoComplete="email"
                placeholder="email@example.com"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="text-gray-900 placeholder:text-gray-400"
              />
            </div>

            {/* Password */}
            <div className="grid gap-2">
              <Label htmlFor="password" className="text-gray-900">
                Password
              </Label>

              <div className="relative">
                <Input
                  id="password"
                  type={showPassword ? "text" : "password"}
                  autoComplete="current-password"
                  required
                  placeholder="••••••••"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="text-gray-900 placeholder:text-gray-400 pr-10"
                />

                <button
                  type="button"
                  aria-label={showPassword ? "Hide password" : "Show password"}
                  aria-pressed={showPassword}
                  className="absolute inset-y-0 right-3 flex items-center text-gray-500 hover:text-gray-700"
                  onClick={() => setShowPassword((v) => !v)}
                >
                  {showPassword ? (
                    <EyeOff className="h-4 w-4" />
                  ) : (
                    <Eye className="h-4 w-4" />
                  )}
                </button>
              </div>
            </div>

            {/* Error */}
            {error && (
              <p role="alert" className="text-sm text-red-500">
                {error}
              </p>
            )}

            {/* Login Button */}
            <Button
              type="submit"
              className="w-full bg-blue-400 text-white hover:bg-blue-700 focus:ring-4 focus:ring-blue-300 disabled:opacity-50 disabled:cursor-not-allowed"
              disabled={isLoading}
            >
              {isLoading ? "Logging in..." : "Login"}
            </Button>

            <p className="text-center text-xs text-gray-600">
              Forgot Password?{" "}
              <Link
                href="/reset-password-request"
                className="text-blue-500 hover:underline"
              >
                Request a password reset from the admin
              </Link>
            </p>
          </div>
        </form>
      </div>
    </main>
  );
}