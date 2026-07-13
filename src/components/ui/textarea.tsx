import { cn } from "@/lib/cn";
import { forwardRef } from "react";

export const Textarea = forwardRef<
  HTMLTextAreaElement,
  React.TextareaHTMLAttributes<HTMLTextAreaElement>
>(function Textarea({ className, ...props }, ref) {
  return (
    <textarea
      ref={ref}
      className={cn(
        "w-full rounded-xl border border-line bg-card px-4 py-2.5 text-[15px] text-ink",
        "placeholder:text-ink-2/60 focus:border-green focus:outline-none min-h-[88px]",
        className,
      )}
      {...props}
    />
  );
});
