"use client";

import { useRef, useState, type KeyboardEvent, type ClipboardEvent } from "react";
import { useRouter } from "next/navigation";
import Image from "next/image";
import Button from "@/components/ui/Button";
import { signup } from "@/services/auth";
import { verify2FA } from "@/services/auth";
import { ApiRequestError } from "@/lib/api";
import { useAuthStore } from "@/store/auth";

export default function OtpPage() {
  const router = useRouter();
  const { signupCredentials, setAccessToken, setQrCode, setSignupCredentials } = useAuthStore();
  const [otp, setOtp] = useState<string[]>(Array(6).fill(""));
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const inputsRef = useRef<(HTMLInputElement | null)[]>([]);

  function handleChange(index: number, value: string) {
    if (!/^\d?$/.test(value)) return;

    const next = [...otp];
    next[index] = value;
    setOtp(next);

    if (value && index < 5) {
      inputsRef.current[index + 1]?.focus();
    }
  }

  function handleKeyDown(index: number, e: KeyboardEvent<HTMLInputElement>) {
    if (e.key === "Backspace" && !otp[index] && index > 0) {
      inputsRef.current[index - 1]?.focus();
    }
  }

  function handlePaste(e: ClipboardEvent<HTMLInputElement>) {
    e.preventDefault();
    const pasted = e.clipboardData.getData("text").replace(/\D/g, "").slice(0, 6);
    if (!pasted) return;

    const next = [...otp];
    for (let i = 0; i < 6; i++) {
      next[i] = pasted[i] || "";
    }
    setOtp(next);
    inputsRef.current[Math.min(pasted.length, 5)]?.focus();
  }

  async function handleSubmit(e: React.SyntheticEvent<HTMLFormElement>) {
    e.preventDefault();
    const code = otp.join("");
    if (code.length < 6) {
      setError("Please enter all 6 digits.");
      return;
    }

    setError("");
    setLoading(true);

    try {
      if (signupCredentials) {
        // Signup flow: call signup again with OTP to complete 2FA setup
        const res = await signup(
          signupCredentials.email,
          signupCredentials.password,
          signupCredentials.fullName,
          code
        );
        setAccessToken(res.data.accessToken);
        setSignupCredentials(null);
      } else {
        // Login flow: verify OTP with temp token
        const res = await verify2FA(code);
        setAccessToken(res.data.accessToken);
      }

      setQrCode(null);
      router.push("/");
    } catch (err) {
      if (err instanceof ApiRequestError) {
        setError(err.message);
      } else {
        setError("Verification failed. Please try again.");
      }
      setOtp(Array(6).fill(""));
      inputsRef.current[0]?.focus();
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
            Two-Factor Verification
          </h2>
          <p className="mb-8 text-sm text-gray-400">
            Enter the 6-digit code from your authenticator app to continue.
          </p>

          {/* Error */}
          {error && (
            <div className="mb-4 rounded-md bg-red-50 px-4 py-3 text-sm text-red-600">
              {error}
            </div>
          )}

          {/* OTP + Submit */}
          <form onSubmit={handleSubmit} className="space-y-8">
            <div className="flex justify-between gap-3">
              {otp.map((digit, i) => (
                <input
                  key={i}
                  ref={(el) => {
                    inputsRef.current[i] = el;
                  }}
                  type="text"
                  inputMode="numeric"
                  maxLength={1}
                  value={digit}
                  onChange={(e) => handleChange(i, e.target.value)}
                  onKeyDown={(e) => handleKeyDown(i, e)}
                  onPaste={i === 0 ? handlePaste : undefined}
                  className="h-14 w-12 rounded-md border border-gray-300 text-center text-xl text-gray-800 outline-none transition-colors focus:border-gray-800 focus:ring-1 focus:ring-gray-800"
                />
              ))}
            </div>

            <Button type="submit" variant="primary" fullWidth disabled={loading}>
              {loading ? "Verifying..." : "Verify & Continue"}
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
