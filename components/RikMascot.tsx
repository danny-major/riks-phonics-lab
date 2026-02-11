export default function RikMascot({ size = 48 }: { size?: number }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 48 48"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-label="Rik the robot mascot"
      role="img"
    >
      {/* Head */}
      <circle cx="24" cy="24" r="20" fill="#6366F1" />
      {/* Face plate */}
      <circle cx="24" cy="26" r="14" fill="#E0E7FF" />
      {/* Left eye */}
      <circle cx="18" cy="23" r="3" fill="#1E293B" />
      {/* Right eye */}
      <circle cx="30" cy="23" r="3" fill="#1E293B" />
      {/* Smile */}
      <path
        d="M18 30 Q24 35 30 30"
        stroke="#1E293B"
        strokeWidth="2"
        strokeLinecap="round"
        fill="none"
      />
      {/* Antenna */}
      <line x1="24" y1="4" x2="24" y2="0" stroke="#6366F1" strokeWidth="2" />
      <circle cx="24" cy="0" r="2" fill="#FB923C" />
    </svg>
  );
}
