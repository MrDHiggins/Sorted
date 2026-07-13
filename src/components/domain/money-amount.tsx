import { formatRand } from "@/lib/format";
import { cn } from "@/lib/cn";

/**
 * Money is mono. Every amount in the product renders through this component.
 * `emphasis` adds the 2px brass underline — key amounts only.
 */
export function MoneyAmount({
  amount,
  cents = false,
  emphasis = false,
  className,
}: {
  amount: number;
  cents?: boolean;
  emphasis?: boolean;
  className?: string;
}) {
  return (
    <span className={cn(emphasis ? "money-key" : "money", className)}>
      {formatRand(amount, { cents })}
    </span>
  );
}
