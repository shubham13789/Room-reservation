"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Image from "next/image";
import Button from "@/components/ui/Button";
import { useAuthStore } from "@/store/auth";

export default function QrSetupPage() {
  const router = useRouter();
  const storedQrCode = useAuthStore((s) => s.qrCode);
  const [qrCode, setQrCode] = useState("");

  useEffect(() => {
    if (!storedQrCode) {
      router.replace("/signup");
      return;
    }
    setQrCode(storedQrCode);
  }, [storedQrCode, router]);

  if (!qrCode) return null;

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
            Set Up Two-Factor Authentication
          </h2>
          <p className="mb-8 text-sm text-gray-400">
            Scan the QR code below with your authenticator app (e.g. Google
            Authenticator, Authy), then continue to enter the verification code.
          </p>

          {/* QR Code */}
          <div className="mb-8 flex justify-center">
            <img
              src={qrCode}
              alt="2FA QR Code"
              className="h-48 w-48 rounded-lg border border-gray-200 p-2"
            />
          </div>

          {/* Continue button */}
          <Button
            type="button"
            variant="primary"
            fullWidth
            onClick={() => router.push("/otp")}
          >
            Continue to Verification
          </Button>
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
