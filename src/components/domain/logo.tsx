import Link from "next/link";
import { cn } from "@/lib/cn";

/** The one logo. Wordmark in Fraunces semibold; the full stop is brass. */
export function Logo({ className, href = "/" }: { className?: string; href?: string }) {
  return (
    <Link
      href={href}
      className={cn(
        "font-[family-name:var(--font-display)] font-semibold tracking-tight text-ink",
        className,
      )}
    >
      sorted<span className="text-gold">.</span>
    </Link>
  );
}
