import Link from "next/link";
import { FileText, Receipt } from "lucide-react";
import { createClient } from "@/lib/supabase/server";
import { TaxCard } from "@/components/domain/tax-card";
import { VatMonitor } from "@/components/domain/vat-monitor";
import { MoneyAmount } from "@/components/domain/money-amount";
import { formatDate, formatDateTime, greeting, todayISO } from "@/lib/format";
import type { TaxSnapshot } from "@/lib/sa-tax";

export default async function DashboardPage() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();

  const { data: profile } = await supabase
    .from("users_profile")
    .select("creator_name, latest_tax_snapshot")
    .eq("id", user!.id)
    .single();

  const snapshot = (profile?.latest_tax_snapshot as TaxSnapshot | null) ?? null;

  // "This month" = calendar month, SAST.
  const today = todayISO();
  const monthStart = today.slice(0, 8) + "01";

  const [{ data: monthInvoices }, { data: monthExpenses }, { data: outstanding }, { data: recentInvoices }, { data: recentExpenses }, { data: rules }] =
    await Promise.all([
      supabase.from("invoices").select("total").eq("user_id", user!.id).eq("status", "paid").gte("paid_at", monthStart),
      supabase.from("expenses").select("amount").eq("user_id", user!.id).gte("expense_date", monthStart),
      supabase.from("invoices").select("total, status, due_date").eq("user_id", user!.id).in("status", ["sent", "overdue"]),
      supabase.from("invoices").select("id, invoice_number, total, status, sent_at, paid_at, updated_at, brands(name)").eq("user_id", user!.id).not("sent_at", "is", null).order("updated_at", { ascending: false }).limit(5),
      supabase.from("expenses").select("id, description, amount, created_at").eq("user_id", user!.id).order("created_at", { ascending: false }).limit(5),
      supabase.from("tax_rules").select("vat_threshold").order("effective_from", { ascending: false }).limit(1),
    ]);

  const incomeThisMonth = (monthInvoices ?? []).reduce((s, i) => s + Number(i.total), 0);
  const expensesThisMonth = (monthExpenses ?? []).reduce((s, e) => s + Number(e.amount), 0);
  const unpaidTotal = (outstanding ?? []).reduce((s, i) => s + Number(i.total), 0);
  const overdueCount = (outstanding ?? []).filter(
    (i) => i.status === "overdue" || i.due_date < today,
  ).length;
  const vatThreshold = Number(rules?.[0]?.vat_threshold ?? 2_300_000);

  const activity = [
    ...(recentInvoices ?? []).map((i) => ({
      key: `inv-${i.id}`,
      icon: "invoice" as const,
      description: `${i.status === "paid" ? "Paid" : "Sent"} — ${i.invoice_number} · ${(i.brands as unknown as { name: string })?.name ?? ""}`,
      amount: Number(i.total),
      at: i.paid_at ?? i.sent_at ?? i.updated_at,
      href: `/invoices/${i.id}`,
    })),
    ...(recentExpenses ?? []).map((e) => ({
      key: `exp-${e.id}`,
      icon: "expense" as const,
      description: e.description,
      amount: -Number(e.amount),
      at: e.created_at,
      href: "/expenses",
    })),
  ]
    .sort((a, b) => (a.at < b.at ? 1 : -1))
    .slice(0, 8);

  return (
    <div className="space-y-6">
      {/* A. Greeting — warm anchor, no metric tiles */}
      <div className="flex items-baseline justify-between">
        <h1 className="text-xl font-medium text-ink">{greeting(profile?.creator_name ?? "there")}</h1>
        <span className="money text-sm text-ink-2">{formatDate(today)}</span>
      </div>

      {/* B. Tax status card — the hero */}
      <TaxCard snapshot={snapshot} />

      {/* C. This month */}
      <div className="grid gap-4 sm:grid-cols-3">
        <Link href="/invoices?filter=paid-this-month" className="rounded-2xl border border-line bg-card px-5 py-4 hover:border-green">
          <p className="text-[13px] text-ink-2">Income this month</p>
          <p className="mt-1 text-xl"><MoneyAmount amount={incomeThisMonth} /></p>
          <p className="money mt-0.5 text-xs text-ink-2">{monthInvoices?.length ?? 0} paid invoice{(monthInvoices?.length ?? 0) === 1 ? "" : "s"}</p>
        </Link>
        <Link href="/expenses?filter=this-month" className="rounded-2xl border border-line bg-card px-5 py-4 hover:border-green">
          <p className="text-[13px] text-ink-2">Expenses this month</p>
          <p className="mt-1 text-xl"><MoneyAmount amount={expensesThisMonth} /></p>
          <p className="money mt-0.5 text-xs text-ink-2">{monthExpenses?.length ?? 0} logged</p>
        </Link>
        <Link href="/invoices?filter=outstanding" className="rounded-2xl border border-line bg-card px-5 py-4 hover:border-green">
          <p className="text-[13px] text-ink-2">Outstanding invoices</p>
          <p className="mt-1 text-xl"><MoneyAmount amount={unpaidTotal} /></p>
          <p className={`money mt-0.5 text-xs ${overdueCount > 0 ? "text-danger" : "text-ink-2"}`}>
            {overdueCount > 0 ? `${overdueCount} overdue` : "nothing overdue"}
          </p>
        </Link>
      </div>

      {/* D. Recent activity */}
      <section className="rounded-2xl border border-line bg-card">
        <h2 className="border-b border-line px-6 py-4 text-[15px] font-medium text-ink">Recent activity</h2>
        {activity.length === 0 ? (
          <p className="px-6 py-8 text-[15px] text-ink-2">
            Once you send your first invoice, this is where it lives.
          </p>
        ) : (
          <ul>
            {activity.map((a) => (
              <li key={a.key} className="border-b border-line last:border-0">
                <Link href={a.href} className="flex items-center gap-4 px-6 py-3.5 hover:bg-tint/40">
                  <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-tint text-green">
                    {a.icon === "invoice" ? <FileText size={15} strokeWidth={1.5} /> : <Receipt size={15} strokeWidth={1.5} />}
                  </span>
                  <span className="min-w-0 flex-1 truncate text-[15px] text-ink">{a.description}</span>
                  <MoneyAmount amount={Math.abs(a.amount)} className={`text-sm ${a.amount < 0 ? "text-ink-2" : "text-ink"}`} />
                  <span className="money hidden text-xs text-ink-2 sm:block">{formatDateTime(a.at)}</span>
                </Link>
              </li>
            ))}
          </ul>
        )}
      </section>

      {/* E. VAT threshold monitor */}
      <VatMonitor turnover={snapshot?.rolling_12m_turnover ?? 0} threshold={vatThreshold} />
    </div>
  );
}
