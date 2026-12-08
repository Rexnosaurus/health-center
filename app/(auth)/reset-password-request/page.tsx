"use client";

import Image from "next/image";
import Link from "next/link";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { requestPasswordReset } from "@/lib/actions/request-password-reset";

export default function ResetPasswordRequestPage() {
  const [email, setEmail] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [submitted, setSubmitted] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (isLoading) return;

    setIsLoading(true);
    setError(null);

    try {
      const result = await requestPasswordReset(email);
      if (result.ok) {
        setSubmitted(true);
      } else {
        setError(result.error);
      }
    } catch {
      setError("Something went wrong. Please try again.");
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <main className="flex min-h-screen flex-col items-center justify-center bg-gray-100 px-4 animate-fade-in">
      <div className="w-full max-w-md rounded-2xl bg-white p-8 shadow-lg">
        <div className="mb-6 flex items-center gap-3">
          <Image src="/logo.svg" alt="Health Center Logo" width={56} height={56} />
          <div className="flex flex-col">
            <h1 className="text-sm font-bold leading-tight text-gray-900">
              Barangay Gavino Maderan Health Center
            </h1>
            <p className="text-xs text-gray-600">Maternal Care & PhilPEN Registry</p>
          </div>
        </div>

        <div className="pb-5">
          <h2 className="text-xl font-bold text-gray-900">Request a password reset</h2>
          <p className="text-sm text-gray-600">
            Enter the email you log in with. The administrator will be notified.
          </p>
        </div>

        {submitted ? (
          <div className="flex flex-col gap-4">
            {/* Same message whether or not the email is registered */}
            <p
              role="status"
              className="rounded-lg bg-green-50 px-3 py-3 text-sm text-green-800"
            >
              If this email belongs to an active account, the administrator has
              been notified. They will send a password reset link to that email
              address.
            </p>
            <Link
              href="/login"
              className="text-center text-sm text-blue-500 hover:underline"
            >
              Back to login
            </Link>
          </div>
        ) : (
          <form onSubmit={handleSubmit}>
            <div className="flex flex-col gap-6">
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
                  maxLength={254}
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="text-gray-900 placeholder:text-gray-400"
                />
              </div>

              {error && (
                <p role="alert" className="text-sm text-red-500">
                  {error}
                </p>
              )}

              <Button
                type="submit"
                className="w-full bg-blue-400 text-white hover:bg-blue-700 focus:ring-4 focus:ring-blue-300 disabled:opacity-50 disabled:cursor-not-allowed"
                disabled={isLoading}
              >
                {isLoading ? "Sending request..." : "Send request to admin"}
              </Button>

              <Link
                href="/login"
                className="text-center text-xs text-blue-500 hover:underline"
              >
                Back to login
              </Link>
            </div>
          </form>
        )}
      </div>
    </main>
  );
}