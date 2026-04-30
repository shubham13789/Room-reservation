"use client";

import { Suspense, useEffect, useRef, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { googleSSOCallback } from "@/services/auth";
import { ApiRequestError } from "@/lib/api";
import { useAuthStore } from "@/store/auth";

function GoogleSSOCallbackContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const setAccessToken = useAuthStore((s) => s.setAccessToken);
  const [error, setError] = useState("");
  const calledRef = useRef(false);

  useEffect(() => {
    if (calledRef.current) return;
    calledRef.current = true;

    const code = searchParams.get("code");

    if (!code) {
      setError("Missing authorization code. Please try again.");
      return;
    }

    googleSSOCallback(code)
      .then((res) => {
        setAccessToken(res.data.accessToken);
        router.replace("/");
      })
      .catch((err) => {
        if (err instanceof ApiRequestError) {
          setError(err.message);
        } else {
          setError("Google sign-in failed. Please try again.");
        }
      });
  }, [searchParams, setAccessToken, router]);

  if (error) {
    return (
      <div className="w-full max-w-md text-center">
        <div className="mb-4 rounded-md bg-red-50 px-4 py-3 text-sm text-red-600">
          {error}
        </div>
        <a href="/login" className="text-sm text-sky-500 hover:text-sky-600">
          Back to Sign In
        </a>
      </div>
    );
  }

  return <p className="text-sm text-gray-400">Signing you in...</p>;
}

export default function GoogleSSOCallbackPage() {
  return (
    <div className="flex min-h-screen items-center justify-center bg-white">
      <Suspense fallback={<p className="text-sm text-gray-400">Loading...</p>}>
        <GoogleSSOCallbackContent />
      </Suspense>
    </div>
  );
}
