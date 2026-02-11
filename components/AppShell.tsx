"use client";

import Link from "next/link";
import RikMascot from "./RikMascot";
import BatteryMeter from "./BatteryMeter";
import { useSettings } from "@/lib/SettingsContext";

interface AppShellProps {
  children: React.ReactNode;
  /** Battery level from 0 to 100 */
  batteryValue?: number;
}

export default function AppShell({ children, batteryValue = 100 }: AppShellProps) {
  const { dyslexiaMode } = useSettings();

  return (
    <div
      className={`flex min-h-svh flex-col bg-background text-foreground${
        dyslexiaMode ? " font-dyslexia" : ""
      }`}
    >
      {/* Header */}
      <header className="flex items-center justify-between px-4 py-3 bg-surface shadow-sm">
        {/* Left: mascot */}
        <Link href="/" className="flex items-center gap-2">
          <RikMascot size={40} />
          <span className="text-lg font-bold text-primary hidden sm:inline">
            Rik&apos;s Phonics Lab
          </span>
        </Link>

        {/* Centre: battery */}
        <BatteryMeter value={batteryValue} />

        {/* Right: settings */}
        <Link
          href="/settings"
          aria-label="Settings"
          className="flex h-12 w-12 items-center justify-center rounded-xl
            text-foreground transition-colors hover:bg-black/5 active:bg-black/10"
        >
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
            <circle cx="12" cy="12" r="3" />
            <path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 1 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-4 0v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 1 1-2.83-2.83l.06-.06A1.65 1.65 0 0 0 4.68 15a1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1 0-4h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 1 1 2.83-2.83l.06.06A1.65 1.65 0 0 0 9 4.68a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 4 0v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 1 1 2.83 2.83l-.06.06A1.65 1.65 0 0 0 19.4 9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 0 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1z" />
          </svg>
        </Link>
      </header>

      {/* Main content */}
      <main className="flex flex-1 flex-col items-center justify-center px-4 py-8">
        {children}
      </main>
    </div>
  );
}
