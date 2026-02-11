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
import phase4 from "@/content/phase4.json";
import type { Level } from "@/lib/types";

const levels = phase4.levels as Level[];

// --- Helpers ---

/** Segment a CCVC / CVCC word into individual phonemes (single letters only for Phase 4). */
function segmentWord(word: string): string[] {
  return word.split("");
}

/** Extract the target word — from correctAnswer if it's a word, or from the quoted word in the prompt. */
function extractTargetWord(level: Level): string {
  if (level.correctAnswer.length > 1 && isNaN(Number(level.correctAnswer))) {
    return level.correctAnswer;
  }
  const match = level.promptText.match(/'([^']+)'/);
  return match ? match[1] : level.correctAnswer;
}

function shuffle<T>(arr: T[]): T[] {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

// --- Component ---

type LevelStatus = "playing" | "retry" | "revealed" | "correct";

export default function Phase4Game() {
  const session = useGameSession(levels);
  const { audioEnabled } = useSettings();

  const [status, setStatus] = useState<LevelStatus>("playing");
  const [built, setBuilt] = useState<{ tile: string; sourceIdx: number }[]>([]);
  const [usedIndices, setUsedIndices] = useState<Set<number>>(new Set());
  const [tilePool, setTilePool] = useState<string[]>([]);

  const level = session.currentLevel;
  const targetWord = level ? extractTargetWord(level) : "";
  const correctPhonemes = level ? segmentWord(targetWord) : [];

  // Generate shuffled tile pool (client-side only to avoid hydration mismatch)
  useEffect(() => {
    if (!level) {
      setTilePool([]);
      return;
    }
    const word = extractTargetWord(level);
    const phonemes = segmentWord(word);
    setTilePool(shuffle(phonemes));
  }, [level?.id]); // eslint-disable-line react-hooks/exhaustive-deps

  // Auto-speak on new level
  useEffect(() => {
    if (level && status === "playing") {
      const word = extractTargetWord(level);
      const id = setTimeout(
        () => speak(`Put the sounds in order for the word: ${word}`, audioEnabled),
        300,
      );
      return () => clearTimeout(id);
    }
  }, [level?.id, status, audioEnabled]); // eslint-disable-line react-hooks/exhaustive-deps

  // Auto-validate when all tiles placed
  useEffect(() => {
    if (!level || status !== "playing") return;
    if (built.length < correctPhonemes.length) return;

    const builtStr = built.map((b) => b.tile).join("");
    if (builtStr === targetWord) {
      session.answer(level.correctAnswer);
      setStatus("correct");
      speak("Well done!", audioEnabled);
    }
  }, [built, level, status, correctPhonemes.length, targetWord, session, audioEnabled]);

  const handleTapTile = useCallback(
    (tile: string, sourceIdx: number) => {
      if (status !== "playing" && status !== "retry") return;
      if (usedIndices.has(sourceIdx)) return;
      if (status === "retry") setStatus("playing");

      setBuilt((prev) => [...prev, { tile, sourceIdx }]);
      setUsedIndices((prev) => new Set(prev).add(sourceIdx));
    },
    [status, usedIndices],
  );

  const handleRemoveTile = useCallback((idx: number) => {
    setBuilt((prev) => {
      const removed = prev[idx];
      const next = prev.filter((_, i) => i !== idx);
      setUsedIndices((prevUsed) => {
        const s = new Set(prevUsed);
        s.delete(removed.sourceIdx);
        return s;
      });
      return next;
    });
  }, []);

  const handleClear = useCallback(() => {
    setBuilt([]);
    setUsedIndices(new Set());
    if (status === "retry") setStatus("playing");
  }, [status]);

  const handleCheck = useCallback(() => {
    if (!level) return;
    const builtStr = built.map((b) => b.tile).join("");

    if (builtStr === targetWord) {
      session.answer(level.correctAnswer);
      setStatus("correct");
      speak("Well done!", audioEnabled);
    } else if (status === "playing") {
      setStatus("retry");
      speak("Not quite, try again!", audioEnabled);
    } else if (status === "retry") {
      session.answer("wrong");
      setStatus("revealed");
      speak(`The correct order is: ${correctPhonemes.join(", ")}`, audioEnabled);
    }
  }, [level, built, targetWord, correctPhonemes, status, session, audioEnabled]);

  const handleReplay = useCallback(() => {
    if (!level) return;
    const word = extractTargetWord(level);
    speak(word, audioEnabled);
  }, [level, audioEnabled]);

  const handleNext = useCallback(() => {
    session.next();
    setStatus("playing");
    setBuilt([]);
    setUsedIndices(new Set());
  }, [session]);

  // --- Completion screen ---
  if (session.isComplete) {
    return (
      <AppShell batteryValue={session.batteryPercent}>
        <div className="flex flex-col items-center gap-6 text-center animate-pop">
          <RikMascot size={120} />
          <h1 className="text-3xl font-extrabold text-primary">
            Sound Circuits Complete!
          </h1>
          <p className="text-lg text-foreground">
            You got{" "}
            <span className="font-bold text-success">{session.correctCount}</span>{" "}
            out of <span className="font-bold">{levels.length}</span> correct!
          </p>
          <p className="text-5xl">
            {session.batteryPercent >= 80
              ? "⭐"
              : session.batteryPercent >= 50
                ? "👍"
                : "💪"}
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

  return (
    <AppShell batteryValue={session.batteryPercent}>
      <LevelScaffold
        promptText={`Put the sounds in order: ${level.imageKey}`}
        imageKey={level.imageKey}
        batteryPercent={session.batteryPercent}
        progressPercent={session.progressPercent}
        showSuccess={status === "correct"}
        onNext={handleNext}
      >
        {/* Replay word button */}
        <div className="mb-2 flex items-center justify-center gap-3">
          <button
            onClick={handleReplay}
            aria-label={`Hear the word ${targetWord} again`}
            className="flex min-h-[56px] items-center gap-2 rounded-2xl bg-secondary px-5 py-3 text-lg font-bold text-white shadow-md transition-all hover:bg-secondary-dark active:scale-[0.97]"
          >
            <svg
              width="22"
              height="22"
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
            </svg>
            Hear word
          </button>
        </div>

        {/* Circuit build area */}
        <div
          className="mb-4 flex min-h-[64px] flex-wrap items-center justify-center gap-2 rounded-2xl border-2 border-dashed border-primary/30 bg-surface p-3"
          role="status"
          aria-live="polite"
          aria-label={`Built sounds: ${built.map((b) => b.tile).join(", ") || "none"}`}
        >
          {built.length === 0 ? (
            <span className="text-muted">Tap sounds in order</span>
          ) : (
            built.map((b, i) => (
              <button
                key={i}
                onClick={() => handleRemoveTile(i)}
                aria-label={`Remove sound ${b.tile}`}
                className="min-h-[48px] min-w-[48px] rounded-xl bg-primary px-3 py-2 text-xl font-bold text-white shadow-sm transition-all active:scale-[0.95]"
              >
                {b.tile}
              </button>
            ))
          )}
        </div>

        {/* Sound tile pool */}
        <div
          className="flex flex-wrap justify-center gap-2"
          role="group"
          aria-label="Available sound tiles"
        >
          {tilePool.map((tile, i) => (
            <button
              key={i}
              onClick={() => handleTapTile(tile, i)}
              disabled={usedIndices.has(i) || status === "revealed"}
              aria-label={`Sound: ${tile}`}
              className={`min-h-[56px] min-w-[56px] rounded-2xl border-2 px-4 py-2 text-xl font-bold transition-all duration-150 select-none ${
                usedIndices.has(i)
                  ? "border-muted/30 bg-muted/10 text-muted"
                  : "border-surface bg-surface text-foreground shadow-sm hover:border-primary active:scale-[0.97]"
              }`}
            >
              {tile}
            </button>
          ))}
        </div>

        {/* Actions */}
        <div className="mt-4 flex flex-wrap items-center justify-center gap-3">
          <button
            onClick={handleClear}
            aria-label="Clear all sounds"
            className="min-h-[48px] rounded-xl border-2 border-muted/30 px-5 py-2 text-base font-semibold text-muted transition-colors hover:border-danger hover:text-danger"
          >
            Clear
          </button>
          {built.length > 0 && status !== "revealed" && (
            <BigButton onClick={handleCheck}>Check</BigButton>
          )}
        </div>

        {/* Feedback */}
        <div aria-live="assertive" className="mt-3 text-center">
          {status === "retry" && (
            <p className="text-lg font-semibold text-secondary animate-shake">
              Not quite — clear and try again!
            </p>
          )}
          {status === "revealed" && (
            <div className="flex flex-col items-center gap-3">
              <p className="text-lg font-semibold text-foreground">
                The correct order is:{" "}
                {correctPhonemes.map((p, i) => (
                  <span
                    key={i}
                    className="mx-0.5 inline-block rounded-lg bg-success px-2 py-0.5 text-white"
                  >
                    {p}
                  </span>
                ))}
              </p>
              <BigButton onClick={handleNext}>Next</BigButton>
            </div>
          )}
        </div>
      </LevelScaffold>
    </AppShell>
  );
}
