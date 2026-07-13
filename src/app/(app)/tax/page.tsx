import { createClient } from "@/lib/supabase/server";
import { MoneyAmount } from "@/components/domain/money-amount";
import { EmptyState } from "@/components/domain/empty-state";
import { TaxBreakdown } from "@/components/domain/tax-breakdown";
import { RefreshTaxButton } from "@/components/domain/refresh-tax-button";
import { YearSelect } from "@/components/domain/year-select";
import { Button } from "@/components/ui/button";
import { formatDate, daysUntil } from "@/lib/format";
import { provisionalDeadlines, currentTaxYear } from "@/lib/sa-tax";
import type { TaxSnapshot, TaxRules } from "@/lib/sa-tax";
import Link from "next/link";

export default async function TaxPage({
  searchParams,
}: {
  searchParams: Promise<{ year?: string }>;
}) {
  const { year } = await searchParams;
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();

  const taxYear = year ?? currentTaxYear();

  const [{ data: calcs }, { data: years }, { data: rules }] = await Promise.all([
    supabase
      .from("tax_calculations")
      .select("*")
      .eq("user_id", user!.id)
      .eq("tax_year", taxYear)
      .order("created_at", { ascending: false })
      .limit(1),
    supabase
      .from("tax_calculations")
      .select("tax_year")
      .eq("user_id", user!.id),
    supabase
      .from("tax_rules")
      .select("*")
      .eq("tax_year", taxYear)
      .order("effective_from", { ascending: false })
      .limit(1),
  ]);

  const snapshot = (calcs?.[0] as unknown as TaxSnapshot | undefined) ?? null;
  const rule = (rules?.[0] as unknown as TaxRules | undefined) ?? null;
  const availableYears = [...new Set([taxYear, ...(years ?? []).map((y) => y.tax_year)])].sort().reverse();
  const deadlines = provisionalDeadlines(taxYear);
  const [, endYear] = taxYear.split("/");

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="font-[family-name:var(--font-display)] text-2xl font-semibold text-ink">
            Tax year <span className="money font-normal">{taxYear}</span>
          </h1>
          <p className="money mt-1 text-sm text-ink-2">Ends {formatDate(`${endYear}-02-28`)}</p>
        </div>
        <div className="flex items-center gap-2">
          <YearSelect years={availableYears} current={taxYear} />
          <RefreshTaxButton />
        </div>
      </div>

      {!snapshot ? (
        <EmptyState
          message="Send your first invoice and we'll show you exactly what SARS is going to want."
          ctaLabel="Create invoice"
          ctaHref="/invoices/new"
        />
      ) : (
        <>
          {/* Snapshot grid */}
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            <Stat label="Gross income YTD" note="from paid invoices" amount={snapshot.gross_income} />
            <Stat label="Deductible expenses YTD" amount={snapshot.deductible_expenses} />
            <Stat label="Taxable income" amount={snapshot.taxable_income} />
            <Stat label="Applicable rebate" note="primary rebate" amount={rule ? Number(rule.primary_rebate) : 0} />
            <div className="rounded-2xl bg-green-deep px-5 py-4 text-white sm:col-span-2 lg:col-span-2">
              <p className="text-[13px] text-[#C4D6C9]">Net estimated tax for {taxYear}</p>
              <p className="mt-1 font-[family-name:var(--font-display)] text-3xl font-medium italic">
                <span className="money-key not-italic text-white">
                  <MoneyAmount amount={snapshot.estimated_annual_tax} className="text-white" />
                </span>
              </p>
              <p className="money mt-1.5 text-xs text-[#8FA796]">
                Rules version {snapshot.rules_version} · calculated {formatDate(snapshot.calculation_date)}
              </p>
            </div>
          </div>

          {/* Provisional schedule */}
          <section className="rounded-2xl border border-line bg-card">
            <h2 className="border-b border-line px-6 py-4 text-[15px] font-medium text-ink">
              Provisional tax payment schedule
            </h2>
            <div className="divide-y divide-line">
              {[
                { label: "First period", date: deadlines.first, amount: snapshot.estimated_provisional_payment_aug },
                { label: "Second period", date: deadlines.second, amount: snapshot.estimated_provisional_payment_feb },
              ].map((p) => {
                const days = daysUntil(p.date);
                return (
                  <div key={p.label} className="flex flex-wrap items-center justify-between gap-3 px-6 py-4">
                    <div>
                      <p className="text-[15px] font-medium text-ink">{p.label}</p>
                      <p className="money text-xs text-ink-2">
                        Due {formatDate(p.date)}{days >= 0 && <span className="text-brass"> · {days} days</span>}
                      </p>
                    </div>
                    <MoneyAmount amount={p.amount} emphasis className="text-lg" />
                  </div>
                );
              })}
            </div>
          </section>

          {/* How is this calculated? The trust-earner. */}
          {rule && <TaxBreakdown snapshot={snapshot} rules={rule} />}
        </>
      )}

      {/* Reminders */}
      <section className="rounded-2xl border border-line bg-card">
        <h2 className="border-b border-line px-6 py-4 text-[15px] font-medium text-ink">Reminders</h2>
        <ul className="divide-y divide-line text-[15px]">
          <li className="flex justify-between px-6 py-3.5">
            <span className="text-ink">Provisional tax — first period</span>
            <span className="money text-sm text-ink-2">{formatDate(deadlines.first)}</span>
          </li>
          <li className="flex justify-between px-6 py-3.5">
            <span className="text-ink">Provisional tax — second period</span>
            <span className="money text-sm text-ink-2">{formatDate(deadlines.second)}</span>
          </li>
          <li className="flex justify-between px-6 py-3.5">
            <span className="text-ink">Tax return filing season opens</span>
            <span className="money text-sm text-ink-2">Jul {endYear} (SARS confirms the date)</span>
          </li>
        </ul>
        <p className="border-t border-line px-6 py-3.5 text-sm text-ink-2">
          Email reminders land 14 days and 3 days before each deadline.{" "}
          <Link href="/settings?tab=notifications" className="text-green underline underline-offset-2">Notification settings</Link>
        </p>
      </section>

      {/* Export */}
      <div className="flex flex-wrap gap-3">
        <a href={`/api/export?type=csv&year=${encodeURIComponent(taxYear)}`}>
          <Button variant="ghost">Export CSV (all data this year)</Button>
        </a>
        <a href={`/api/export?type=accountant-pack&year=${encodeURIComponent(taxYear)}`}>
          <Button variant="ghost">Export accountant pack (PDF)</Button>
        </a>
      </div>

      <p className="text-[13px] text-ink-2">
        Sorted provides estimates based on current SARS tables and the data you&rsquo;ve entered.
        This is not tax advice. Consult a registered tax practitioner before filing.
      </p>
    </div>
  );
}

function Stat({ label, note, amount }: { label: string; note?: string; amount: number }) {
  return (
    <div className="rounded-2xl border border-line bg-card px-5 py-4">
      <p className="text-[13px] text-ink-2">{label}{note && <span className="text-ink-2/70"> · {note}</span>}</p>
      <p className="mt-1 text-xl"><MoneyAmount amount={amount} /></p>
    </div>
  );
}
