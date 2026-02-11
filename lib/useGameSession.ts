"use client";

import { useState, useCallback, useMemo } from "react";
import type { Level } from "./types";

export interface GameSessionState {
  /** Index of the level the player is currently on */
  currentLevelIndex: number;
  /** Number of correct answers so far */
  correctCount: number;
  /** The current Level object (undefined once all levels are done) */
  currentLevel: Level | undefined;
  /** 0–100 representing progress through the level pack */
  progressPercent: number;
  /** 0–100 battery value derived from accuracy */
  batteryPercent: number;
  /** True after the last level has been answered */
  isComplete: boolean;
  /** True if the most recent answer was correct (resets on next()) */
  lastAnswerCorrect: boolean | null;

  /** Submit an answer for the current level. Returns true if correct. */
  answer: (choice: string) => boolean;
  /** Advance to the next level */
  next: () => void;
  /** Reset the session back to the beginning */
  reset: () => void;
}

export function useGameSession(levels: Level[]): GameSessionState {
  const [currentLevelIndex, setCurrentLevelIndex] = useState(0);
  const [correctCount, setCorrectCount] = useState(0);
  const [answered, setAnswered] = useState(0);
  const [lastAnswerCorrect, setLastAnswerCorrect] = useState<boolean | null>(null);

  const total = levels.length;
  const isComplete = answered >= total;
  const currentLevel = isComplete ? undefined : levels[currentLevelIndex];

  const progressPercent = useMemo(
    () => (total === 0 ? 100 : Math.round((answered / total) * 100)),
    [answered, total],
  );

  const batteryPercent = useMemo(
    () => (answered === 0 ? 100 : Math.round((correctCount / answered) * 100)),
    [correctCount, answered],
  );

  const answer = useCallback(
    (choice: string): boolean => {
      if (isComplete || !currentLevel) return false;
      const correct = choice === currentLevel.correctAnswer;
      if (correct) setCorrectCount((c) => c + 1);
      setAnswered((a) => a + 1);
      setLastAnswerCorrect(correct);
      return correct;
    },
    [isComplete, currentLevel],
  );

  const next = useCallback(() => {
    if (currentLevelIndex < total - 1) {
      setCurrentLevelIndex((i) => i + 1);
    }
    setLastAnswerCorrect(null);
  }, [currentLevelIndex, total]);

  const reset = useCallback(() => {
    setCurrentLevelIndex(0);
    setCorrectCount(0);
    setAnswered(0);
    setLastAnswerCorrect(null);
  }, []);

  return {
    currentLevelIndex,
    correctCount,
    currentLevel,
    progressPercent,
    batteryPercent,
    isComplete,
    lastAnswerCorrect,
    answer,
    next,
    reset,
  };
}
