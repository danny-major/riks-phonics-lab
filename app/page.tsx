import Link from "next/link";
import AppShell from "@/components/AppShell";
import BigButton from "@/components/BigButton";
import RikMascot from "@/components/RikMascot";
import RikSpeechBubble from "@/components/RikSpeechBubble";

export default function Home() {
  return (
    <AppShell batteryValue={80}>
      <div className="flex flex-col items-center gap-8 text-center">
        <h1 className="text-4xl font-extrabold tracking-tight text-primary sm:text-5xl">
          Rik&apos;s Phonics Lab
        </h1>

        <RikSpeechBubble>
          <p className="text-foreground">Hi there! Ready to learn some sounds?</p>
        </RikSpeechBubble>

        <Link href="/games/phase2">
          <BigButton>Start</BigButton>
        </Link>

        <RikMascot size={180} />
      </div>

      {/* Footer */}
      <div className="mt-auto pt-12 pb-6">
        <a
          href="/parent"
          className="text-sm text-muted underline-offset-4 transition-colors hover:text-foreground hover:underline"
        >
          Parent / Teacher
        </a>
      </div>
    </AppShell>
  );
}
