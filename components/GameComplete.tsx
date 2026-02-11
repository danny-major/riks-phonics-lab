"use client";

import Link from "next/link";
import AppShell from "./AppShell";
import BigButton from "./BigButton";
import RikMascot from "./RikMascot";
import BatteryMeter from "./BatteryMeter";

interface GameCompleteProps {
  title: string;
  correctCount: number;
  totalLevels: number;
  batteryPercent: number;
  onReplay: () => void;
  /** Route for the next phase, e.g. "/games/phase3". Omit on last phase. */
  nextPhaseHref?: string;
  nextPhaseLabel?: string;
}

const encouragement = [
  "Rik is fully charged! Amazing work!",
  "You supercharged Rik's battery!",
  "Wow, what a phonics champion!",
];

export default function GameComplete({
  title,
  correctCount,
  totalLevels,
  batteryPercent,
  onReplay,
  nextPhaseHref,
  nextPhaseLabel = "Next Phase",
}: GameCompleteProps) {
  const msg = encouragement[Math.min(Math.floor(batteryPercent / 40), encouragement.length - 1)];

  return (
    <AppShell batteryValue={100}>
      <div className="flex flex-col items-center gap-6 text-center animate-pop">
        {/* Rik fully charged */}
        <RikMascot size={140} />

        <h1 className="text-3xl font-extrabold text-primary">{title}</h1>

        {/* Battery at 100 to show "fully charged" */}
        <BatteryMeter value={100} />

        <p className="text-lg font-semibold text-foreground">{msg}</p>

        <p className="text-foreground">
          You got{" "}
          <span className="text-xl font-bold text-success">{correctCount}</span>{" "}
          out of <span className="text-xl font-bold">{totalLevels}</span> correct!
        </p>

        <p className="text-5xl">
          {batteryPercent >= 80 ? "⭐" : batteryPercent >= 50 ? "👍" : "💪"}
        </p>

        {/* Action buttons */}
        <div className="flex flex-col gap-3 w-full max-w-xs">
          <BigButton onClick={onReplay} className="w-full">
            Replay
          </BigButton>

          {nextPhaseHref && (
            <Link href={nextPhaseHref}>
              <BigButton variant="secondary" className="w-full">
                {nextPhaseLabel}
              </BigButton>
            </Link>
          )}

          <Link href="/play">
            <BigButton
              variant="secondary"
              className="w-full !bg-transparent !text-muted !shadow-none hover:!text-foreground"
            >
              Back to Map
            </BigButton>
          </Link>
        </div>
      </div>
    </AppShell>
  );
}
