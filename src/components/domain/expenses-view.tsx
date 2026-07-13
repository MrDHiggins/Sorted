"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select } from "@/components/ui/select";
import { Dialog } from "@/components/ui/dialog";
import { MoneyAmount } from "@/components/domain/money-amount";
import { EmptyState } from "@/components/domain/empty-state";
import { toast } from "@/components/ui/toaster";
import { saveExpense, deleteExpense } from "@/lib/actions/expenses";
import { formatDate, todayISO } from "@/lib/format";
import type { Expense, ExpenseCategory } from "@/lib/db.types";
import { Trash2 } from "lucide-react";

/** Category guidance — real, SA-creator-relevant copy. Shown under the dropdown. */
const CATEGORY_TIPS: Record<ExpenseCategory, string> = {
  equipment: "Cameras, lenses, tripods, mics, lighting. Fully deductible if used only for content. 50% if also personal.",
  software: "Editing software, presets, Adobe subscriptions, Canva Pro.",
  data_and_phone: "Airtime and data used for posting, uploads, and business calls. Usually 50–70% if the line is also personal.",
  home_studio: "Rent or bond portion of the room you shoot in, based on floor area.",
  shoot_travel: "Uber/petrol to a shoot, flights and accommodation for brand trips.",
  wardrobe: "Clothing and props specifically for shoots — not everyday clothes.",
  other: "Anything else you think SARS should know about. Add a note explaining why.",
};

const CATEGORY_LABELS: Record<ExpenseCategory, string> = {
  equipment: "Equipment",
  software: "Software",
  data_and_phone: "Data and phone",
  home_studio: "Home studio",
  shoot_travel: "Shoot travel",
  wardrobe: "Wardrobe",
  other: "Other",
};

export function ExpensesView({ expenses }: { expenses: Expense[] }) {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [category, setCategory] = useState<ExpenseCategory>("equipment");
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  async function submit(e: React.FormEvent<HTMLFormElement>, logAnother: boolean) {
    e.preventDefault();
    setBusy(true); setError(null);
    const form = e.currentTarget;
    const res = await saveExpense(new FormData(form));
    setBusy(false);
    if (res.error) return setError(res.error);
    toast("Expense logged.");
    router.refresh();
    if (logAnother) form.reset();
    else setOpen(false);
  }

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="font-[family-name:var(--font-display)] text-2xl font-semibold text-ink">Expenses</h1>
        <Button onClick={() => setOpen(true)}>Log expense</Button>
      </div>

      {expenses.length === 0 ? (
        <EmptyState
          message="Camera, editing software, data, home studio — track it here and pay less tax."
          ctaLabel="Log an expense"
          onCtaClick={() => setOpen(true)}
        />
      ) : (
        <div className="overflow-x-auto rounded-2xl border border-line bg-card">
          <table className="w-full text-[15px]">
            <thead>
              <tr className="border-b border-line text-left text-[13px] text-ink-2">
                <th className="px-5 py-3 font-medium">Date</th>
                <th className="px-5 py-3 font-medium">Description</th>
                <th className="hidden px-5 py-3 font-medium sm:table-cell">Category</th>
                <th className="px-5 py-3 text-right font-medium">Amount</th>
                <th className="hidden px-5 py-3 text-right font-medium sm:table-cell">Deductible</th>
                <th className="px-2 py-3" />
              </tr>
            </thead>
            <tbody>
              {expenses.map((exp) => (
                <tr key={exp.id} className="border-b border-line last:border-0 hover:bg-tint/40">
                  <td className="money px-5 py-3.5 text-sm text-ink-2">{formatDate(exp.expense_date)}</td>
                  <td className="px-5 py-3.5 text-ink">{exp.description}</td>
                  <td className="hidden px-5 py-3.5 text-sm text-ink-2 sm:table-cell">{CATEGORY_LABELS[exp.category]}</td>
                  <td className="px-5 py-3.5 text-right"><MoneyAmount amount={Number(exp.amount)} cents /></td>
                  <td className="money hidden px-5 py-3.5 text-right text-sm text-ink-2 sm:table-cell">{exp.deductible_pct}%</td>
                  <td className="px-2 py-3.5">
                    <button
                      aria-label={`Delete ${exp.description}`}
                      className="rounded-lg p-1.5 text-ink-2 hover:bg-tint"
                      onClick={async () => {
                        await deleteExpense(exp.id);
                        toast("Expense removed.");
                        router.refresh();
                      }}
                    >
                      <Trash2 size={15} strokeWidth={1.5} />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* Log expense — modal, not a page. A 20-second action. */}
      <Dialog open={open} onClose={() => setOpen(false)} title="Log expense">
        <form onSubmit={(e) => submit(e, false)} className="space-y-4" id="expense-form">
          <div>
            <Label htmlFor="amount">Amount</Label>
            <div className="relative">
              <span className="money pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-ink-2">R</span>
              <Input id="amount" name="amount" type="number" step="0.01" min="0.01" money required autoFocus className="pl-8" placeholder="0.00" />
            </div>
          </div>
          <div>
            <Label htmlFor="category">Category</Label>
            <Select id="category" name="category" value={category}
              onChange={(e) => setCategory(e.target.value as ExpenseCategory)}>
              {Object.entries(CATEGORY_LABELS).map(([value, label]) => (
                <option key={value} value={value}>{label}</option>
              ))}
            </Select>
            <p className="mt-1.5 text-xs text-ink-2">{CATEGORY_TIPS[category]}</p>
          </div>
          <div>
            <Label htmlFor="description">Description</Label>
            <Input id="description" name="description" required placeholder="e.g. Sigma 30mm lens" />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <Label htmlFor="expense_date">Date</Label>
              <Input id="expense_date" name="expense_date" type="date" className="money" defaultValue={todayISO()} required />
            </div>
            <div>
              <Label htmlFor="deductible_pct">
                Deductible{" "}
                <a href="https://www.sars.gov.za/individuals/" target="_blank" rel="noopener noreferrer" className="text-brass underline underline-offset-2">not sure?</a>
              </Label>
              <Select id="deductible_pct" name="deductible_pct" defaultValue="100">
                <option value="100">100%</option>
                <option value="50">50%</option>
                <option value="0">0%</option>
              </Select>
            </div>
          </div>
          <div>
            <Label htmlFor="receipt">Receipt <span className="text-ink-2/70">(optional — future-you says thanks)</span></Label>
            <input id="receipt" name="receipt" type="file" accept="image/*,.pdf"
              className="block w-full text-sm text-ink-2 file:mr-3 file:rounded-lg file:border file:border-line file:bg-paper file:px-3 file:py-1.5 file:text-sm file:text-ink" />
          </div>
          {error && <p className="text-sm text-danger">{error}</p>}
          <div className="flex gap-2">
            <Button className="flex-1" disabled={busy}>{busy ? "Saving…" : "Save"}</Button>
            <Button variant="ghost" type="button" disabled={busy}
              onClick={() => {
                const form = document.getElementById("expense-form") as HTMLFormElement;
                if (form.reportValidity()) submit({ preventDefault: () => {}, currentTarget: form } as unknown as React.FormEvent<HTMLFormElement>, true);
              }}>
              Save + log another
            </Button>
          </div>
        </form>
      </Dialog>
    </div>
  );
}
