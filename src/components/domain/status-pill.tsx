import { cn } from "@/lib/cn";
import type { InvoiceStatus } from "@/lib/db.types";

const styles: Record<InvoiceStatus, string> = {
  draft: "bg-line text-ink-2",
  sent: "bg-tint text-green",
  paid: "bg-tint text-green",
  overdue: "bg-danger-tint text-danger",
  cancelled: "bg-line/60 text-ink-2/70",
};

const labels: Record<InvoiceStatus, string> = {
  draft: "Draft",
  sent: "Sent",
  paid: "Paid",
  overdue: "Overdue",
  cancelled: "Cancelled",
};

export function StatusPill({ status, className }: { status: InvoiceStatus; className?: string }) {
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-xs font-medium",
        styles[status],
        className,
      )}
    >
      {/* Paid earns the brass dot — money moment. */}
      {status === "paid" && <span className="h-1.5 w-1.5 rounded-full bg-gold" />}
      {labels[status]}
    </span>
  );
}
