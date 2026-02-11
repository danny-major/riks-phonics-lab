"use client";

import { useState, useEffect, useCallback } from "react";
import Link from "next/link";
import AppShell from "@/components/AppShell";
import LevelScaffold from "@/components/LevelScaffold";
import BigButton from "@/components/BigButton";
import RikMascot from "@/components/RikMascot";
import { useGameSession } from "@/lib/useGameSession";
import { useSettings } from "@/lib/SettingsContext";
import { speak } from "@/lib/speak";
import phase2 from "@/content/phase2.json";
import type { Level } from "@/lib/types";

const levels = phase2.levels as Level[];

type LevelStatus = "playing" | "retry" | "revealed" | "correct";

export default function Phase2Game() {
  const session = useGameSession(levels);
  const { audioEnabled } = useSettings();

  const [status, setStatus] = useState<LevelStatus>("playing");
  const [wrongChoice, setWrongChoice] = useState<string | null>(null);

  const level = session.currentLevel;

  // Auto-speak the prompt when a new level loads
  useEffect(() => {
    if (level && status === "playing") {
      // Small delay so voices have time to load on first render
      const id = setTimeout(() => speak(level.promptText, audioEnabled), 300);
      return () => clearTimeout(id);
    }
  }, [level?.id, status, audioEnabled]);

  const handleChoice = useCallback(
    (choice: string) => {
      if (!level) return;

      const isCorrect = choice === level.correctAnswer;

      if (isCorrect) {
        session.answer(choice);
        setStatus("correct");
        speak("Well done!", audioEnabled);
      } else if (status === "playing") {
        // First wrong attempt — allow retry
        setWrongChoice(choice);
        setStatus("retry");
        speak("Try again!", audioEnabled);
      } else if (status === "retry") {
        // Second wrong attempt — record the miss and reveal
        session.answer(choice);
        setWrongChoice(choice);
        setStatus("revealed");
        speak(`The answer is ${level.correctAnswer}`, audioEnabled);
      }
    },
    [level, status, session, audioEnabled],
  );

  const handleNext = useCallback(() => {
    session.next();
    setStatus("playing");
    setWrongChoice(null);
  }, [session]);

  // --- Completion screen ---
  if (session.isComplete) {
    return (
      <AppShell batteryValue={session.batteryPercent}>
        <div className="flex flex-col items-center gap-6 text-center animate-pop">
          <RikMascot size={120} />
          <h1 className="text-3xl font-extrabold text-primary">
            Sound Power-Up Complete!
          </h1>
          <p className="text-lg text-foreground">
            You got{" "}
            <span className="font-bold text-success">{session.correctCount}</span>{" "}
            out of <span className="font-bold">{levels.length}</span> correct!
          </p>
          <p className="text-5xl">
            {session.batteryPercent >= 80 ? "⭐" : session.batteryPercent >= 50 ? "👍" : "💪"}
          </p>
          <div className="flex flex-col gap-3 sm:flex-row">
            <BigButton onClick={session.reset}>Play Again</BigButton>
            <Link href="/">
              <BigButton variant="secondary">Home</BigButton>
            </Link>
          </div>
        </div>
      </AppShell>
    );
  }

  if (!level) return null;

  // --- Active level ---
  return (
    <AppShell batteryValue={session.batteryPercent}>
      <LevelScaffold
        promptText={level.promptText}
        imageKey={level.imageKey}
        batteryPercent={session.batteryPercent}
        progressPercent={session.progressPercent}
        showSuccess={status === "correct"}
        onNext={handleNext}
      >
        {/* Option buttons — 2×2 grid */}
        <div className="grid grid-cols-2 gap-3">
          {level.options.map((option) => {
            let btnClass =
              "min-h-[64px] w-full rounded-2xl border-2 px-4 py-3 text-xl font-bold transition-all duration-150 select-none ";

            if (status === "revealed" && option === level.correctAnswer) {
              // Highlight the correct answer
              btnClass += "border-success bg-success text-white animate-pop";
            } else if (
              (status === "retry" || status === "revealed") &&
              option === wrongChoice
            ) {
              // Wrong choice — red + shake
              btnClass += "border-danger bg-danger/10 text-danger animate-shake";
            } else {
              // Default
              btnClass +=
                "border-surface bg-surface text-foreground shadow-sm hover:border-primary active:scale-[0.97]";
            }

            return (
              <button
                key={option}
                className={btnClass}
                onClick={() => handleChoice(option)}
                disabled={status === "correct" || status === "revealed"}
              >
                {option}
              </button>
            );
          })}
        </div>

        {/* Retry / revealed messages */}
        {status === "retry" && (
          <p className="mt-4 text-center text-lg font-semibold text-secondary">
            Not quite — try once more!
          </p>
        )}
        {status === "revealed" && (
          <div className="mt-4 flex flex-col items-center gap-3">
            <p className="text-center text-lg font-semibold text-foreground">
              The answer is{" "}
              <span className="font-bold text-success">{level.correctAnswer}</span>
            </p>
            <BigButton onClick={handleNext}>Next</BigButton>
          </div>
        )}
      </LevelScaffold>
    </AppShell>
  );
}
