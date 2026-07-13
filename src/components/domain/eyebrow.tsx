import { cn } from "@/lib/cn";

export function Eyebrow({ children, className }: { children: React.ReactNode; className?: string }) {
  return (
    <span
      className={cn(
        "money block text-xs uppercase tracking-[0.14em] text-brass",
        className,
      )}
    >
      {children}
    </span>
  );
}
