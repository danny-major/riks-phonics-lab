"use client";

import RikMascot from "./RikMascot";
import RikSpeechBubble from "./RikSpeechBubble";
import AudioButton from "./AudioButton";
import BatteryMeter from "./BatteryMeter";
import BigButton from "./BigButton";
import { useSettings } from "@/lib/SettingsContext";
import { speak } from "@/lib/speak";

interface LevelScaffoldProps {
  /** Text Rik says in the speech bubble */
  promptText: string;
  /** Emoji or short string shown alongside the prompt */
  imageKey?: string;
  /** 0–100 battery level */
  batteryPercent: number;
  /** 0–100 progress through levels */
  progressPercent: number;
  /** Whether the player just answered correctly */
  showSuccess: boolean;
  /** Called when the player taps "Next" after a correct answer */
  onNext: () => void;
  /** Game-specific interaction area (option buttons, etc.) */
  children: React.ReactNode;
}

export default function LevelScaffold({
  promptText,
  imageKey,
  batteryPercent,
  progressPercent,
  showSuccess,
  onNext,
  children,
}: LevelScaffoldProps) {
  const { audioEnabled } = useSettings();

  return (
    <div className="flex w-full max-w-md flex-col items-center gap-6">
      {/* Top bar: battery + progress */}
      <div className="flex w-full items-center justify-between">
        <BatteryMeter value={batteryPercent} />
        <span className="text-sm font-semibold text-muted">{progressPercent}%</span>
      </div>

      {/* Progress bar */}
      <div className="h-2 w-full overflow-hidden rounded-full bg-muted/30">
        <div
          className="h-full rounded-full bg-primary transition-all duration-500"
          style={{ width: `${progressPercent}%` }}
        />
      </div>

      {/* Rik + speech bubble */}
      <div className="flex items-start gap-3">
        <RikMascot size={56} />
        <RikSpeechBubble>
          <p className="text-foreground">
            {imageKey && <span className="mr-2 text-2xl">{imageKey}</span>}
            {promptText}
          </p>
        </RikSpeechBubble>
      </div>

      {/* Audio button */}
      <AudioButton
        label="Hear the question"
        onClick={() => speak(promptText, audioEnabled)}
      />

      {/* Game interaction area OR success state */}
      {showSuccess ? (
        <div className="flex flex-col items-center gap-4 animate-pop">
          <span className="text-5xl" role="img" aria-label="Correct">
            🎉
          </span>
          <p className="text-xl font-bold text-success">Well done!</p>
          <BigButton onClick={onNext}>Next</BigButton>
        </div>
      ) : (
        <div className="w-full">{children}</div>
      )}
    </div>
  );
}
