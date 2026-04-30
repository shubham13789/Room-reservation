"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Image from "next/image";
import Input from "@/components/ui/Input";
import Button from "@/components/ui/Button";
import { login } from "@/services/auth";
import { ApiRequestError } from "@/lib/api";
import { useAuthStore } from "@/store/auth";

export default function LoginPage() {
  const router = useRouter();
  const setAccessToken = useAuthStore((s) => s.setAccessToken);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e: React.SyntheticEvent<HTMLFormElement>) {
    e.preventDefault();
    setError("");
    setLoading(true);

    try {
      const res = await login(email, password);
      const { accessToken, isTwoFAEnabled } = res.data;

      if (isTwoFAEnabled) {
        setAccessToken(accessToken);
        router.push("/otp");
      } else {
        setAccessToken(accessToken);
        router.push("/");
      }
    } catch (err) {
      if (err instanceof ApiRequestError) {
        setError(err.message);
      } else {
        setError("Something went wrong. Please try again.");
      }
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="flex min-h-screen">
      {/* Left side - Form */}
      <div className="flex w-full flex-col items-center justify-center bg-white px-8 lg:w-1/2">
        <div className="w-full max-w-md">
          {/* Logo */}
          <Image
            src="/SM_logo_large.png"
            alt="Smartshore"
            width={482}
            height={77}
            className="mb-12.5"
          />

          {/* Heading */}
          <div className="heading">
            <h2 className="mb-1 h-13.5 text-center text-4xl font-normal text-gray-800">
              Meeting Room Sign In
            </h2>
            <p className="mb-9.5 text-center text-base text-light-gray">
              Please enter your details.
            </p>
          </div>

          {/* Error */}
          {error && (
            <div className="mb-4 rounded-md bg-red-50 px-4 py-3 text-sm text-red-600">
              {error}
            </div>
          )}

          {/* Form */}
          <form onSubmit={handleSubmit} className="space-y-5">
            <Input
              id="email"
              type="email"
              label="Email"
              variant="outlined"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
            />

            <Input
              id="password"
              type="password"
              label="Password"
              variant="outlined"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
            />

            {/* Create account link */}
            <div>
              <a
                href="/signup"
                className="text-sm text-sky-500 hover:text-sky-600"
              >
                Create account
              </a>
            </div>

            {/* Sign In button */}
            <Button type="submit" variant="primary" fullWidth disabled={loading}>
              {loading ? "Signing In..." : "Sign In"}
            </Button>

            {/* Divider */}
            <div className="flex items-center gap-4">
              <div className="h-px flex-1 bg-gray-200" />
              <span className="text-sm text-gray-400">Or</span>
              <div className="h-px flex-1 bg-gray-200" />
            </div>

            {/* Google login */}
            <Button
              type="button"
              variant="outline"
              fullWidth
              onClick={() => { window.location.href = "/api/auth/google-sso"; }}
            >
              <svg className="h-5 w-5" viewBox="0 0 24 24">
                <path
                  d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92a5.06 5.06 0 01-2.2 3.32v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.1z"
                  fill="#4285F4"
                />
                <path
                  d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
                  fill="#34A853"
                />
                <path
                  d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"
                  fill="#FBBC05"
                />
                <path
                  d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"
                  fill="#EA4335"
                />
              </svg>
              Login with Google
            </Button>
          </form>
        </div>
      </div>

      {/* Right side - Blue illustration panel */}
      <div className="hidden items-center justify-center bg-sky-400 lg:flex lg:w-1/2">
        <div className="relative flex h-72 w-72 items-center justify-center rounded-full bg-sky-500/50">
          <div className="flex flex-col items-center gap-4">
            <div className="h-28 w-40 rounded-md bg-gray-200/80 shadow-lg" />
            <div className="flex gap-6">
              <div className="h-16 w-10 rounded-md bg-gray-200/80 shadow-lg" />
              <div className="h-20 w-28 rounded-md bg-gray-200/80 shadow-lg" />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
