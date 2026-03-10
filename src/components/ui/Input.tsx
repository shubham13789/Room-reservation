"use client";

import { useState, type InputHTMLAttributes } from "react";

type InputVariant = "underline" | "outlined" | "filled";

interface InputProps extends Omit<InputHTMLAttributes<HTMLInputElement>, "type"> {
  label?: string;
  variant?: InputVariant;
  type?: "text" | "email" | "password" | "number" | "tel" | "url" | "search";
  error?: string;
}

const variantStyles: Record<InputVariant, string> = {
  underline:
    "w-full border-b border-gray-300 py-2 text-sm text-gray-800 outline-none focus:border-gray-800 bg-transparent",
  outlined:
    "w-full rounded-md border border-gray-300 px-3 py-2 text-sm text-gray-800 outline-none focus:border-gray-800 focus:ring-1 focus:ring-gray-800",
  filled:
    "w-full rounded-md border border-transparent bg-gray-100 px-3 py-2 text-sm text-gray-800 outline-none focus:border-gray-800 focus:bg-white",
};

export default function Input({
  label,
  variant = "underline",
  type = "text",
  error,
  id,
  className = "",
  ...props
}: InputProps) {
  const [showPassword, setShowPassword] = useState(false);
  const isPassword = type === "password";
  const resolvedType = isPassword && showPassword ? "text" : type;

  return (
    <div>
      {label && (
        <label htmlFor={id} className="mb-1 block text-sm text-gray-500">
          {label}
        </label>
      )}
      <div className="relative">
        <input
          id={id}
          type={resolvedType}
          className={`${variantStyles[variant]} ${isPassword ? "pr-10" : ""} ${error ? "border-red-500 focus:border-red-500" : ""} ${className}`}
          {...props}
        />
        {isPassword && (
          <button
            type="button"
            onClick={() => setShowPassword(!showPassword)}
            className="absolute right-0 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600"
          >
            {showPassword ? (
              <svg
                xmlns="http://www.w3.org/2000/svg"
                className="h-5 w-5"
                fill="none"
                viewBox="0 0 24 24"
                stroke="currentColor"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={1.5}
                  d="M15 12a3 3 0 11-6 0 3 3 0 016 0z"
                />
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={1.5}
                  d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z"
                />
              </svg>
            ) : (
              <svg
                xmlns="http://www.w3.org/2000/svg"
                className="h-5 w-5"
                fill="none"
                viewBox="0 0 24 24"
                stroke="currentColor"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={1.5}
                  d="M13.875 18.825A10.05 10.05 0 0112 19c-4.478 0-8.268-2.943-9.543-7a9.97 9.97 0 011.563-3.029m5.858.908a3 3 0 114.243 4.243M9.878 9.878l4.242 4.242M9.878 9.878L6.59 6.59m7.532 7.532l3.29 3.29M3 3l18 18"
                />
              </svg>
            )}
          </button>
        )}
      </div>
      {error && <p className="mt-1 text-xs text-red-500">{error}</p>}
    </div>
  );
}
