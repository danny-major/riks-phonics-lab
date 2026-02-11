interface RikSpeechBubbleProps {
  children: React.ReactNode;
}

export default function RikSpeechBubble({ children }: RikSpeechBubbleProps) {
  return (
    <div className="relative max-w-sm rounded-2xl bg-surface px-6 py-4 text-lg shadow-md">
      {children}
      {/* Tail pointing left toward Rik */}
      <div
        className="absolute -left-3 top-4 h-0 w-0
          border-t-[8px] border-r-[12px] border-b-[8px]
          border-t-transparent border-r-surface border-b-transparent"
        aria-hidden="true"
      />
    </div>
  );
}
