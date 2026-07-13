import { MoneyAmount } from "@/components/domain/money-amount";

/**
 * Calm, brass-accented information — not alarm. Only shown when rolling
 * 12-month turnover is above half the compulsory registration threshold.
 * Threshold verified for 2026/27: R2.3m from 1 April 2026 (Budget 2026).
 */
export function VatMonitor({ turnover, threshold }: { turnover: number; threshold: number }) {
  if (turnover <= threshold / 2) return null;
  const pct = Math.min(100, (turnover / threshold) * 100);
  return (
    <section className="rounded-2xl border border-line bg-card px-6 py-5">
      <div className="mb-2 flex flex-wrap items-baseline justify-between gap-2">
        <p className="text-[15px] text-ink">
          You&rsquo;re at <MoneyAmount amount={turnover} emphasis /> of the{" "}
          <MoneyAmount amount={threshold} /> VAT registration threshold.
        </p>
        <a
          href="https://www.sars.gov.za/types-of-tax/value-added-tax/"
          target="_blank"
          rel="noopener noreferrer"
          className="text-sm text-brass underline underline-offset-2"
        >
          Learn what this means
        </a>
      </div>
      <div className="h-2 overflow-hidden rounded-full bg-tint-deep" aria-label={`${Math.round(pct)}% of VAT threshold`}>
        <div className="h-full rounded-full bg-gold" style={{ width: `${pct}%` }} />
      </div>
    </section>
  );
}
