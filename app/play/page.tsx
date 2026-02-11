import Link from "next/link";
import AppShell from "@/components/AppShell";
import RikMascot from "@/components/RikMascot";

const phases = [
  {
    number: 2,
    title: "Sound Power-Up",
    description: "Learn your letter sounds",
    href: "/games/phase2",
    emoji: "🔤",
    color: "bg-primary",
  },
  {
    number: 3,
    title: "Build the Word",
    description: "Blend digraphs into words",
    href: "/games/phase3",
    emoji: "🧩",
    color: "bg-secondary",
  },
  {
    number: 4,
    title: "Sound Circuits",
    description: "Segment CCVC and CVCC words",
    href: "/games/phase4",
    emoji: "⚡",
    color: "bg-success",
  },
];

export default function PlayMap() {
  return (
    <AppShell>
      <div className="flex w-full max-w-md flex-col items-center gap-8">
        <RikMascot size={80} />
        <h1 className="text-2xl font-extrabold text-primary sm:text-3xl">
          Choose your mission
        </h1>

        {/* Phase cards — vertical progression */}
        <div className="relative flex w-full flex-col items-center gap-4">
          {/* Connecting line */}
          <div
            className="absolute left-1/2 top-0 bottom-0 w-1 -translate-x-1/2 rounded-full bg-muted/20"
            aria-hidden="true"
          />

          {phases.map((phase, i) => (
            <Link
              key={phase.number}
              href={phase.href}
              className="group relative z-10 flex w-full items-center gap-4 rounded-2xl bg-surface p-4 shadow-sm transition-all hover:shadow-md hover:-translate-y-0.5 active:scale-[0.98]"
            >
              {/* Phase badge */}
              <div
                className={`flex h-14 w-14 shrink-0 items-center justify-center rounded-xl text-2xl ${phase.color} text-white shadow-sm`}
              >
                {phase.emoji}
              </div>

              <div className="flex flex-col">
                <span className="text-xs font-semibold uppercase tracking-wide text-muted">
                  Phase {phase.number}
                </span>
                <span className="text-lg font-bold text-foreground group-hover:text-primary">
                  {phase.title}
                </span>
                <span className="text-sm text-muted">{phase.description}</span>
              </div>

              {/* Arrow */}
              <svg
                className="ml-auto h-5 w-5 shrink-0 text-muted transition-colors group-hover:text-primary"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
                aria-hidden="true"
              >
                <path d="M9 18l6-6-6-6" />
              </svg>
            </Link>
          ))}
        </div>

        {/* Suggestion */}
        <p className="text-center text-sm text-muted">
          Start with Phase 2 and work your way up!
        </p>
      </div>
    </AppShell>
  );
}
