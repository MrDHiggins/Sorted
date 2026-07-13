import { cn } from "@/lib/cn";
import { forwardRef } from "react";

export const Input = forwardRef<
  HTMLInputElement,
  React.InputHTMLAttributes<HTMLInputElement> & { money?: boolean }
>(function Input({ className, money, ...props }, ref) {
  return (
    <input
      ref={ref}
      className={cn(
        "w-full rounded-xl border border-line bg-card px-4 py-2.5 text-[15px] text-ink",
        "placeholder:text-ink-2/60 focus:border-green focus:outline-none",
        // Brass means money: money fields focus in brass, not green.
        money && "money text-right focus:border-gold",
        className,
      )}
      {...props}
    />
  );
});
