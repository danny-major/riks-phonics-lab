"use client";

import Link from "next/link";
import AppShell from "@/components/AppShell";
import Toggle from "@/components/Toggle";
import AudioButton from "@/components/AudioButton";
import { useSettings } from "@/lib/SettingsContext";
import { speak } from "@/lib/speak";

export default function SettingsPage() {
  const { dyslexiaMode, audioEnabled, updateSettings } = useSettings();

  return (
    <AppShell>
      <div className="flex w-full max-w-md flex-col gap-8">
        <div className="flex items-center gap-4">
          <Link
            href="/"
            className="flex h-12 w-12 items-center justify-center rounded-xl
              text-foreground transition-colors hover:bg-black/5 active:bg-black/10"
            aria-label="Back to home"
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
              <path d="M15 18l-6-6 6-6" />
            </svg>
          </Link>
          <h1 className="text-2xl font-bold">Settings</h1>
        </div>

        <div className="flex flex-col gap-6 rounded-2xl bg-surface p-6 shadow-sm">
          <Toggle
            label="Dyslexia-friendly font"
            checked={dyslexiaMode}
            onChange={(v) => updateSettings({ dyslexiaMode: v })}
          />

          <hr className="border-background" />

          <Toggle
            label="Audio enabled"
            checked={audioEnabled}
            onChange={(v) => updateSettings({ audioEnabled: v })}
          />

          <div className="flex items-center gap-4 pt-2">
            <AudioButton
              label="Test audio"
              onClick={() => speak("Hello! I am Rik. Let's learn some sounds!", audioEnabled)}
            />
            <span className="text-sm text-muted">Tap to test</span>
          </div>
        </div>
      </div>
    </AppShell>
  );
}
