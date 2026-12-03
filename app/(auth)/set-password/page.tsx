"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { Eye, EyeOff } from "lucide-react";
import { createClient } from "@/lib/supabase/client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

export default function SetPasswordPage() {
  const router = useRouter();
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);

  // Only someone arriving from a valid invite/reset link has a session
  useEffect(() => {
    createClient()
      .auth.getUser()
      .then(({ data }) => {
        if (!data.user) router.replace("/login");
      });
  }, [router]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (password.length < 8) return setError("Use at least 8 characters.");
    if (password !== confirm) return setError("Passwords don't match.");

    setIsLoading(true);
    const { error } = await createClient().auth.updateUser({ password });
    setIsLoading(false);

    if (error) return setError(error.message);
    router.replace("/login");
  };

  return (
    <main className="flex min-h-screen flex-col items-center justify-center bg-gray-100 px-4 animate-fade-in">
      <div className="w-full max-w-md rounded-2xl bg-white p-8 shadow-lg">
        {/* Logo and Health Center Name */}
        <div className="mb-6 flex items-center gap-3">
          <Image src="/logo.svg" alt="Health Center Logo" width={56} height={56} />

          <div className="flex flex-col">
            <h1 className="text-sm font-bold leading-tight text-gray-900">
              Barangay Gavino Maderan Health Center
            </h1>
            <p className="text-xs text-gray-600">Maternal Care & PhilPEN Registry</p>
          </div>
        </div>

        {/* Heading */}
        <div className="pb-5">
          <h2 className="text-xl font-bold text-gray-900">Set Your Password</h2>
          <p className="text-sm text-gray-600">
            Choose a password to finish setting up your account.
          </p>
        </div>

        <form onSubmit={handleSubmit}>
          <div className="flex flex-col gap-6">
            {/* New password */}
            <div className="grid gap-2">
              <Label htmlFor="password" className="text-gray-900">
                New Password
              </Label>
              <div className="relative">
                <Input
                  id="password"
                  type={showPassword ? "text" : "password"}
                  required
                  minLength={8}
                  placeholder="At least 8 characters"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="pr-10 text-gray-900 placeholder:text-gray-400"
                />
                <button
                  type="button"
                  aria-label={showPassword ? "Hide password" : "Show password"}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-500 hover:text-gray-700"
                  onClick={() => setShowPassword((v) => !v)}
                >
                  {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                </button>
              </div>
            </div>

            {/* Confirm password */}
            <div className="grid gap-2">
              <Label htmlFor="confirm" className="text-gray-900">
                Confirm Password
              </Label>
              <Input
                id="confirm"
                type={showPassword ? "text" : "password"}
                required
                placeholder="Re-enter your password"
                value={confirm}
                onChange={(e) => setConfirm(e.target.value)}
                className="text-gray-900 placeholder:text-gray-400"
              />
            </div>

            {/* Error */}
            {error && <p className="text-sm text-red-500">{error}</p>}

            {/* Submit */}
            <Button
              type="submit"
              className="w-full bg-blue-400 text-white hover:bg-blue-700 focus:ring-4 focus:ring-blue-300 disabled:cursor-not-allowed disabled:opacity-50"
              disabled={isLoading}
            >
              {isLoading ? "Saving..." : "Save Password"}
            </Button>
          </div>
        </form>
      </div>
    </main>
  );
}