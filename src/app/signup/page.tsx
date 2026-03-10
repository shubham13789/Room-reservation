"use client";

import Image from "next/image";
import Input from "@/components/ui/Input";
import Button from "@/components/ui/Button";

export default function SignUpPage() {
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

          {/* Form */}
          <form onSubmit={(e) => e.preventDefault()} className="space-y-5">
            <Input
              id="email"
              type="email"
              label="Email"
              variant="underline"
            />

            <Input
              id="password"
              type="password"
              label="Password"
              variant="underline"
            />

            <Input
              id="confirm-password"
              type="password"
              label="Confirm Password"
              variant="underline"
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
            <Button type="submit" variant="primary" fullWidth>
              Sign Up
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
