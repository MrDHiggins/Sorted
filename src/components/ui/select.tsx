import { cn } from "@/lib/cn";
import { forwardRef } from "react";

export const Select = forwardRef<
  HTMLSelectElement,
  React.SelectHTMLAttributes<HTMLSelectElement>
>(function Select({ className, children, ...props }, ref) {
  return (
    <select
      ref={ref}
      className={cn(
        "w-full rounded-xl border border-line bg-card px-4 py-2.5 text-[15px] text-ink",
        "focus:border-green focus:outline-none appearance-none",
        className,
      )}
      {...props}
    >
      {children}
    </select>
  );
});
