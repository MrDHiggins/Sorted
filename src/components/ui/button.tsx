import { cn } from "@/lib/cn";
import { forwardRef } from "react";

type Variant = "primary" | "ghost" | "danger" | "brass";
type Size = "sm" | "md" | "lg";

const variants: Record<Variant, string> = {
  primary: "bg-green text-white hover:bg-green-deep",
  ghost: "bg-transparent text-green border border-line hover:border-green",
  danger: "bg-transparent text-danger border border-line hover:border-danger",
  brass: "bg-gold text-green-deep font-bold hover:brightness-105",
};
const sizes: Record<Size, string> = {
  sm: "px-3.5 py-2 text-sm rounded-[10px]",
  md: "px-5 py-2.5 text-[15px] rounded-xl",
  lg: "px-6 py-3 text-base rounded-xl",
};

export const Button = forwardRef<
  HTMLButtonElement,
  React.ButtonHTMLAttributes<HTMLButtonElement> & { variant?: Variant; size?: Size }
>(function Button({ className, variant = "primary", size = "md", ...props }, ref) {
  return (
    <button
      ref={ref}
      className={cn(
        "inline-flex items-center justify-center gap-2 font-medium transition-colors",
        "disabled:opacity-50 disabled:pointer-events-none cursor-pointer active:translate-y-px",
        variants[variant],
        sizes[size],
        className,
      )}
      {...props}
    />
  );
});
