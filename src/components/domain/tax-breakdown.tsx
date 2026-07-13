"use client";

/**
 * "How is this calculated?" — expandable, honest, every step shown.
 * This is the trust-earner: the same maths the server ran, in plain English.
 */
import { useState } from "react";
import { ChevronDown } from "lucide-react";
import { MoneyAmount } from "@/components/domain/money-amount";
import { formatRand } from "@/lib/format";
import { grossTax } from "@/lib/sa-tax";
import type { TaxSnapshot, TaxRules } from "@/lib/sa-tax";

export function TaxBreakdown({ snapshot, rules }: { snapshot: TaxSnapshot; rules: TaxRules }) {
  const [open, setOpen] = useState(false);
  const gross = grossTax(snapshot.taxable_income, rules.brackets);

  const sorted = [...rules.brackets].sort((a, b) => a.threshold - b.threshold);
  let applied = sorted[0];
  for (const b of sorted) if (snapshot.taxable_income > b.threshold) applied = b;

  return (
    <section className="rounded-2xl border border-line bg-card">
      <button
        onClick={() => setOpen((v) => !v)}
        className="flex w-full items-center justify-between px-6 py-4 text-left"
        aria-expanded={open}
      >
        <span className="text-[15px] font-medium text-ink">How is this calculated?</span>
        <ChevronDown size={16} strokeWidth={1.5} className={`text-brass transition-transform ${open ? "rotate-180" : ""}`} />
      </button>
      {open && (
        <div className="space-y-4 border-t border-line px-6 py-5 text-[15px]">
          <Step n={1} label="Every rand a brand has actually paid you this tax year">
            Gross income = <MoneyAmount amount={snapshot.gross_income} />
          </Step>
          <Step n={2} label="Minus your deductible expenses (each at its deductible %)">
            <MoneyAmount amount={snapshot.gross_income} /> − <MoneyAmount amount={snapshot.deductible_expenses} /> ={" "}
            <MoneyAmount amount={snapshot.taxable_income} /> taxable income
          </Step>
          <Step n={3} label={`SARS's ${snapshot.tax_year} brackets (rules version ${snapshot.rules_version})`}>
            Your taxable income falls in the bracket starting at{" "}
            <span className="money">{formatRand(applied.threshold)}</span>: base of{" "}
            <span className="money">{formatRand(applied.base)}</span> plus{" "}
            <span className="money">{Math.round(applied.rate * 100)}%</span> of the amount above it ={" "}
            <MoneyAmount amount={Math.round(gross)} /> gross tax
          </Step>
          <Step n={4} label="Minus the primary rebate every taxpayer gets">
            <MoneyAmount amount={Math.round(gross)} /> − <MoneyAmount amount={Number(rules.primary_rebate)} /> ={" "}
            <MoneyAmount amount={snapshot.estimated_annual_tax} emphasis /> estimated tax (never below zero)
          </Step>
          <Step n={5} label="Split into provisional payments, annualised from what you've earned so far">
            About <MoneyAmount amount={snapshot.estimated_provisional_payment_aug} /> in August and{" "}
            <MoneyAmount amount={snapshot.estimated_provisional_payment_feb} /> in February.
          </Step>
          <p className="text-sm text-ink-2">
            The estimate assumes your income keeps its current pace. Every calculation is stored with
            its rules version, so past numbers stay reproducible even when SARS updates the tables.
          </p>
        </div>
      )}
    </section>
  );
}

function Step({ n, label, children }: { n: number; label: string; children: React.ReactNode }) {
  return (
    <div className="flex gap-3.5">
      <span className="money mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-tint text-xs text-green">{n}</span>
      <div>
        <p className="text-sm text-ink-2">{label}</p>
        <p className="mt-0.5 text-ink">{children}</p>
      </div>
    </div>
  );
}
