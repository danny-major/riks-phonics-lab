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
import phase3 from "@/content/phase3.json";
import type { Level } from "@/lib/types";

const levels = phase3.levels as Level[];

// --- Phoneme segmenter (longest-match, Phase 3 digraphs/trigraphs) ---

const PHONEMES = [
  // trigraphs first
  "igh",
  "ear",
  "air",
  "ure",
  // digraphs
  "ch",
  "sh",
  "th",
  "ng",
  "ai",
  "ee",
  "oa",
  "oo",
  "ar",
  "or",
  "ur",
  "ow",
  "oi",
  "er",
];

function segmentWord(word: string): string[] {
  const tiles: string[] = [];
  let i = 0;
  while (i < word.length) {
    let matched = false;
    for (const ph of PHONEMES) {
      if (word.startsWith(ph, i)) {
        tiles.push(ph);
        i += ph.length;
        matched = true;
        break;
      }
    }
    if (!matched) {
      tiles.push(word[i]);
      i++;
    }
  }
  return tiles;
}

const DISTRACTOR_POOL = ["b", "d", "f", "g", "j", "k", "l", "p", "w", "z"];

function pickDistractors(existing: string[], count: number): string[] {
  const available = DISTRACTOR_POOL.filter((d) => !existing.includes(d));
  const picked: string[] = [];
  for (let i = 0; i < count && available.length > 0; i++) {
    const idx = Math.floor(Math.random() * available.length);
    picked.push(available.splice(idx, 1)[0]);
  }
  return picked;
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

export default function Phase3Game() {
  const session = useGameSession(levels);
  const { audioEnabled } = useSettings();

  const [status, setStatus] = useState<LevelStatus>("playing");
  const [built, setBuilt] = useState<{ tile: string; sourceIdx: number }[]>([]);
  const [usedIndices, setUsedIndices] = useState<Set<number>>(new Set());

  const level = session.currentLevel;
  const [tilePool, setTilePool] = useState<string[]>([]);

  // Generate tile pool client-side only (avoids hydration mismatch from Math.random)
  useEffect(() => {
    if (!level) {
      setTilePool([]);
      return;
    }
    const correctTiles = segmentWord(level.correctAnswer);
    const distractors = pickDistractors(correctTiles, 2);
    setTilePool(shuffle([...correctTiles, ...distractors]));
  }, [level?.id]); // eslint-disable-line react-hooks/exhaustive-deps

  // Auto-speak prompt on new level
  useEffect(() => {
    if (level && status === "playing") {
      const id = setTimeout(() => speak(level.promptText, audioEnabled), 300);
      return () => clearTimeout(id);
    }
  }, [level?.id, status, audioEnabled]);

  // Auto-check when built word reaches correctAnswer length
  useEffect(() => {
    if (!level || status !== "playing") return;
    const builtStr = built.map((b) => b.tile).join("");
    if (builtStr.length < level.correctAnswer.length) return;

    if (builtStr === level.correctAnswer) {
      session.answer(level.correctAnswer);
      setStatus("correct");
      speak("Well done!", audioEnabled);
    }
  }, [built, level, status, session, audioEnabled]);

  const handleTapTile = useCallback(
    (tile: string, sourceIdx: number) => {
      if (status !== "playing" && status !== "retry") return;
      if (usedIndices.has(sourceIdx)) return;

      // If retrying, reset to playing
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

    if (builtStr === level.correctAnswer) {
      session.answer(level.correctAnswer);
      setStatus("correct");
      speak("Well done!", audioEnabled);
    } else if (status === "playing") {
      setStatus("retry");
      speak("Not quite, try again!", audioEnabled);
    } else if (status === "retry") {
      session.answer(builtStr);
      setStatus("revealed");
      speak(`The answer is ${level.correctAnswer}`, audioEnabled);
    }
  }, [level, built, status, session, audioEnabled]);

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
            Build the Word Complete!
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

  const builtStr = built.map((b) => b.tile).join("");
  const correctTiles = segmentWord(level.correctAnswer);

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
        {/* Built word area */}
        <div className="mb-4 flex min-h-[64px] flex-wrap items-center justify-center gap-2 rounded-2xl border-2 border-dashed border-muted/50 bg-surface p-3">
          {built.length === 0 ? (
            <span className="text-muted">Tap tiles to build the word</span>
          ) : (
            built.map((b, i) => (
              <button
                key={i}
                onClick={() => handleRemoveTile(i)}
                className="min-h-[48px] min-w-[48px] rounded-xl bg-primary px-3 py-2 text-xl font-bold text-white shadow-sm transition-all active:scale-[0.95]"
              >
                {b.tile}
              </button>
            ))
          )}
        </div>

        {/* Tile pool */}
        <div className="flex flex-wrap justify-center gap-2">
          {tilePool.map((tile, i) => (
            <button
              key={i}
              onClick={() => handleTapTile(tile, i)}
              disabled={usedIndices.has(i) || status === "revealed"}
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

        {/* Action buttons */}
        <div className="mt-4 flex flex-wrap items-center justify-center gap-3">
          <button
            onClick={handleClear}
            className="min-h-[48px] rounded-xl border-2 border-muted/30 px-5 py-2 text-base font-semibold text-muted transition-colors hover:border-danger hover:text-danger"
          >
            Clear
          </button>
          {built.length > 0 && status !== "revealed" && (
            <BigButton onClick={handleCheck}>Check</BigButton>
          )}
        </div>

        {/* Feedback messages */}
        {status === "retry" && (
          <p className="mt-3 text-center text-lg font-semibold text-secondary">
            Not quite — clear and try again!
          </p>
        )}
        {status === "revealed" && (
          <div className="mt-3 flex flex-col items-center gap-3">
            <p className="text-center text-lg font-semibold text-foreground">
              The answer is:{" "}
              {correctTiles.map((t, i) => (
                <span
                  key={i}
                  className="mx-0.5 inline-block rounded-lg bg-success px-2 py-0.5 text-white"
                >
                  {t}
                </span>
              ))}
            </p>
            <BigButton onClick={handleNext}>Next</BigButton>
          </div>
        )}
      </LevelScaffold>
    </AppShell>
  );
}
