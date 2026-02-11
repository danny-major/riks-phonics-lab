import { type ButtonHTMLAttributes } from "react";

type Variant = "primary" | "secondary";

interface BigButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: Variant;
}

const variantClasses: Record<Variant, string> = {
  primary:
    "bg-primary text-white hover:bg-primary-dark active:scale-[0.97] shadow-md",
  secondary:
    "bg-secondary text-white hover:bg-secondary-dark active:scale-[0.97] shadow-md",
};

export default function BigButton({
  variant = "primary",
  className = "",
  children,
  ...props
}: BigButtonProps) {
  return (
    <button
      className={`min-h-[56px] min-w-[160px] rounded-2xl px-8 py-3 text-xl font-bold
        transition-all duration-150 select-none
        ${variantClasses[variant]} ${className}`}
      {...props}
    >
      {children}
    </button>
  );
}
