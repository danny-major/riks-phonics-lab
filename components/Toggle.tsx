"use client";

interface ToggleProps {
  checked: boolean;
  onChange: (checked: boolean) => void;
  label: string;
}

export default function Toggle({ checked, onChange, label }: ToggleProps) {
  return (
    <label className="flex cursor-pointer items-center gap-3 select-none">
      <span className="text-base font-medium">{label}</span>
      <button
        role="switch"
        aria-checked={checked}
        aria-label={label}
        onClick={() => onChange(!checked)}
        className={`relative inline-flex h-8 w-14 shrink-0 items-center rounded-full
          transition-colors duration-200 ${checked ? "bg-primary" : "bg-muted"}`}
      >
        <span
          className={`inline-block h-6 w-6 rounded-full bg-white shadow-sm transition-transform duration-200
            ${checked ? "translate-x-7" : "translate-x-1"}`}
        />
      </button>
    </label>
  );
}
