import Link from "next/link";
import { Button } from "@/components/ui/button";

/** Never "No records found." Every empty state offers a next action. */
export function EmptyState({
  message,
  ctaLabel,
  ctaHref,
  onCtaClick,
}: {
  message: string;
  ctaLabel: string;
  ctaHref?: string;
  onCtaClick?: () => void;
}) {
  return (
    <div className="flex flex-col items-center gap-4 rounded-2xl border border-dashed border-line bg-tint/40 px-6 py-14 text-center">
      <p className="max-w-md text-[15px] text-ink-2">{message}</p>
      {ctaHref ? (
        <Link href={ctaHref}>
          <Button>{ctaLabel}</Button>
        </Link>
      ) : (
        <Button onClick={onCtaClick}>{ctaLabel}</Button>
      )}
    </div>
  );
}
