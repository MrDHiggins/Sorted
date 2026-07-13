import Link from "next/link";
import { MoneyAmount } from "@/components/domain/money-amount";
import { formatRand, formatDate, daysUntil } from "@/lib/format";
import { provisionalDeadlines } from "@/lib/sa-tax";
import type { TaxSnapshot } from "@/lib/sa-tax";

/**
 * The hero widget. Deep green room, Fraunces headline, mono numbers,
 * brass on the key amount. One serif moment on this screen — this is it.
 */
export function TaxCard({ snapshot }: { snapshot: TaxSnapshot | null }) {
  if (!snapshot || snapshot.gross_income === 0) {
    return (
      <section className="rounded-3xl bg-green-deep px-7 py-9 text-white">
        <h2 className="font-[family-name:var(--font-display)] text-2xl font-medium italic sm:text-3xl">
          Once you send your first invoice, we&rsquo;ll show you what SARS is going to want.
        </h2>
        <p className="mt-3 max-w-md text-[15px] text-[#C4D6C9]">
          Your live tax estimate lives here — it updates every time a brand pays you.
        </p>
        <Link href="/invoices/new" className="mt-6 inline-block rounded-xl bg-gold px-5 py-2.5 font-bold text-green-deep">
          Send your first invoice
        </Link>
      </section>
    );
  }

  const deadlines = provisionalDeadlines(snapshot.tax_year);
  const nextIsAug = daysUntil(deadlines.first) >= 0;
  const nextDeadline = nextIsAug ? deadlines.first : deadlines.second;
  const nextAmount = nextIsAug
    ? snapshot.estimated_provisional_payment_aug
    : snapshot.estimated_provisional_payment_feb;
  const days = daysUntil(nextDeadline);

  // Tax-year progress.
  const [startY] = snapshot.tax_year.split("/").map(Number);
  const start = new Date(`${startY}-03-01`).getTime();
  const end = new Date(`${startY + 1}-02-28`).getTime();
  const pct = Math.min(100, Math.max(0, ((Date.now() - start) / (end - start)) * 100));

  return (
    <section className="rounded-3xl bg-green-deep px-7 py-8 text-white">
      <h2 className="font-[family-name:var(--font-display)] text-2xl font-medium italic leading-snug sm:text-3xl">
        You&rsquo;ll owe SARS about{" "}
        <span className="money-key not-italic text-white">{formatRand(snapshot.estimated_annual_tax)}</span>{" "}
        this tax year.
      </h2>
      <p className="mt-3 text-[15px] text-[#C4D6C9]">
        Based on <MoneyAmount amount={snapshot.gross_income} className="text-white" /> earned so far in{" "}
        <span className="money">{snapshot.tax_year}</span>, minus{" "}
        <MoneyAmount amount={snapshot.deductible_expenses} className="text-white" /> deductible expenses.
      </p>

      <div className="mt-6" aria-label={`Tax year ${Math.round(pct)}% complete`}>
        <div className="mb-1.5 flex justify-between text-xs text-[#8FA796]">
          <span className="money">1 Mar</span>
          <span>Tax year {Math.round(pct)}% done</span>
          <span className="money">28 Feb</span>
        </div>
        <div className="h-2 overflow-hidden rounded-full bg-white/15">
          <div className="h-full rounded-full bg-white/70" style={{ width: `${pct}%` }} />
        </div>
      </div>

      <div className="mt-6 flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-white/15 bg-white/5 px-5 py-4">
        <div>
          <p className="text-sm font-medium">Next provisional tax payment</p>
          <p className="mt-0.5 text-[13px] text-[#C4D6C9]">
            <MoneyAmount amount={nextAmount} className="text-gold" /> due{" "}
            <span className="money">{formatDate(nextDeadline)}</span>{" "}
            <span className="money">({days} days)</span>
          </p>
        </div>
        <Link href="/tax" className="money text-xs text-[#C4D6C9] underline underline-offset-4 hover:text-white">
          How is this calculated?
        </Link>
      </div>
    </section>
  );
}
