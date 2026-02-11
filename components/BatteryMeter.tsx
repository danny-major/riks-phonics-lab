"use client";

interface BatteryMeterProps {
  /** Battery level from 0 to 100 */
  value: number;
}

export default function BatteryMeter({ value }: BatteryMeterProps) {
  const clamped = Math.max(0, Math.min(100, Math.round(value)));

  const fillColor =
    clamped > 50 ? "#34D399" : clamped > 20 ? "#FBBF24" : "#F87171";

  return (
    <div className="flex items-center gap-1.5" aria-label={`Battery: ${clamped}%`}>
      <svg
        width="32"
        height="18"
        viewBox="0 0 32 18"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        role="img"
        aria-hidden="true"
      >
        {/* Battery outline */}
        <rect
          x="0.5"
          y="0.5"
          width="27"
          height="17"
          rx="3"
          stroke="currentColor"
          strokeWidth="1.5"
          fill="none"
        />
        {/* Terminal nub */}
        <rect x="28.5" y="5" width="3" height="8" rx="1" fill="currentColor" />
        {/* Fill level */}
        <rect
          x="3"
          y="3"
          width={Math.max(0, (clamped / 100) * 22)}
          height="12"
          rx="1.5"
          fill={fillColor}
        />
      </svg>
      <span className="text-sm font-semibold tabular-nums">{clamped}%</span>
    </div>
  );
}
