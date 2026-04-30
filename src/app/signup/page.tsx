"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Image from "next/image";
import Input from "@/components/ui/Input";
import Button from "@/components/ui/Button";
import { signup } from "@/services/auth";
import { ApiRequestError } from "@/lib/api";
import { useAuthStore } from "@/store/auth";

export default function SignUpPage() {
  const router = useRouter();
  const { setAccessToken, setQrCode, setSignupCredentials } = useAuthStore();
  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e: React.SyntheticEvent<HTMLFormElement>) {
    e.preventDefault();
    setError("");

    if (password !== confirmPassword) {
      setError("Passwords do not match.");
      return;
    }

    setLoading(true);

    try {
      const res = await signup(email, password, fullName);
      setAccessToken(res.data.accessToken);
      setQrCode(res.data.qrCode);
      setSignupCredentials({ email, password, fullName });
      router.push("/qr-setup");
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
            width={180}
            height={40}
            className="mb-2"
          />

          {/* Heading */}
          <h2 className="mb-1 text-2xl font-normal text-gray-800">
            Create Account
          </h2>
          <p className="mb-8 text-sm text-gray-400">
            Please enter your details to sign up.
          </p>

          {/* Error */}
          {error && (
            <div className="mb-4 rounded-md bg-red-50 px-4 py-3 text-sm text-red-600">
              {error}
            </div>
          )}

          {/* Form */}
          <form onSubmit={handleSubmit} className="space-y-5">
            <Input
              id="fullName"
              type="text"
              label="Full Name"
              variant="underline"
              value={fullName}
              onChange={(e) => setFullName(e.target.value)}
              required
            />

            <Input
              id="email"
              type="email"
              label="Email"
              variant="underline"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
            />

            <Input
              id="password"
              type="password"
              label="Password"
              variant="underline"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
            />

            <Input
              id="confirm-password"
              type="password"
              label="Confirm Password"
              variant="underline"
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
              required
            />

            {/* Sign in link */}
            <div>
              <span className="text-sm text-gray-400">
                Already have an account?{" "}
              </span>
              <a
                href="/login"
                className="text-sm text-sky-500 hover:text-sky-600"
              >
                Sign In
              </a>
            </div>

            {/* Sign Up button */}
            <Button type="submit" variant="primary" fullWidth disabled={loading}>
              {loading ? "Signing Up..." : "Sign Up"}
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
