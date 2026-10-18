"use client";

import Image from "next/image";
import { createClient } from "@/lib/supabase/client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { Eye, EyeOff } from 'lucide-react';
import SupabaseAuth from "@/lib/utils/auth/SupabaseAuth";
import AuthenticationInterface from "@/lib/utils/auth/AuthenticationInterface";

//TO DO:
// Cookies/Session thing
// Logout

export default function Home() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);

  const [showPassword, setShowPassword] = useState(false);
  

  const router = useRouter();

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();

    const supabase = createClient();

    const auth: AuthenticationInterface = new SupabaseAuth(supabase);

    setIsLoading(true);
    setError(null);

    try {
      /* OLD METHOD
      const { error } = await supabase.auth.signInWithPassword({
        email,
        password,
      });

      if (error) {
        throw error;
      }
      */

      await auth.login(email, password);  // This throws an error by itself.

      router.push("/dashboard");
      router.refresh();
    } catch (error: unknown) {
      setError(
        error instanceof Error
          ? error.message
          : "An error occurred while logging in."
      );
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
          <h2 className="text-xl font-bold text-gray-900">
            Log In
          </h2>
          <p className="text-sm text-gray-600">
            For registered barangay midwives.
          </p>

        </div>

        <form onSubmit={handleLogin}>
          <div className="flex flex-col gap-6">

            {/* Email */}
            <div className="grid gap-2">
              <Label htmlFor="email" className="text-gray-900">Email</Label>

              <Input
                id="email"
                type="email"
                placeholder="email@example.com"
                required
                value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="text-gray-900 placeholder:text-gray-400"
              />
            </div>

            {/* Password */}
            <div className="relative gap-2">

              <div className="flex items-center justify-between pb-2">
                <Label htmlFor="password" className="text-gray-900">Password</Label>

              </div>

              <Input
                id="password"
                type={showPassword ? "text" : "password"}
                required
                placeholder="......."
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="text-gray-900 placeholder:text-gray-400 pr-10"
              />

              <button
                type="button"
                className="absolute right-3 top-1/2 items-center text-gray-500 hover:text-gray-700"
                onClick={() => setShowPassword(!showPassword)}
              >
                {showPassword ? <EyeOff size={20} /> : <Eye size={20} />}
                
              </button>
            </div>

            {/* Error */}
            {error && (
              <p className="text-sm text-red-500">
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

          </div>
        </form>
      </div>
    </main>
  );
}