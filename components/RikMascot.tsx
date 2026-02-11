import Image from "next/image";

export default function RikMascot({ size = 48 }: { size?: number }) {
  return (
    <Image
      src="/rik.png"
      alt="Rik the robot mascot"
      width={size}
      height={size}
      className="object-contain"
      priority
    />
  );
}
