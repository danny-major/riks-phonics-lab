"use client";

import { type ButtonHTMLAttributes } from "react";

interface AudioButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  label: string;
}

export default function AudioButton({
  label,
  className = "",
  ...props
}: AudioButtonProps) {
  return (
    <button
      aria-label={label}
      className={`flex h-14 w-14 items-center justify-center rounded-full
        bg-primary text-white shadow-md transition-all duration-150
        hover:bg-primary-dark active:scale-[0.95] ${className}`}
      {...props}
    >
      {/* Speaker icon */}
      <svg
        width="24"
        height="24"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
        aria-hidden="true"
      >
        <polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5" fill="currentColor" />
        <path d="M15.54 8.46a5 5 0 0 1 0 7.07" />
        <path d="M19.07 4.93a10 10 0 0 1 0 14.14" />
      </svg>
    </button>
  );
}
