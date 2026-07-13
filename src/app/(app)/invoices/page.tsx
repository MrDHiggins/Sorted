import Link from "next/link";
import { createClient } from "@/lib/supabase/server";
import { StatusPill } from "@/components/domain/status-pill";
import { MoneyAmount } from "@/components/domain/money-amount";
import { EmptyState } from "@/components/domain/empty-state";
import { Button } from "@/components/ui/button";
import { formatDate, todayISO } from "@/lib/format";
import type { InvoiceStatus } from "@/lib/db.types";

export default async function InvoicesPage({
  searchParams,
}: {
  searchParams: Promise<{ q?: string; status?: string; filter?: string }>;
}) {
  const { q, status, filter } = await searchParams;
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();

  let query = supabase
    .from("invoices")
    .select("id, invoice_number, issue_date, due_date, status, total, brands(name)")
    .eq("user_id", user!.id)
    .order("issue_date", { ascending: false });

  if (status && status !== "all") query = query.eq("status", status);
  if (filter === "outstanding") query = query.in("status", ["sent", "overdue"]);
  if (filter === "paid-this-month") {
    query = query.eq("status", "paid").gte("paid_at", todayISO().slice(0, 8) + "01");
  }

  const { data: invoices } = await query;
  const today = todayISO();

  const filtered = (invoices ?? []).filter((i) => {
    if (!q) return true;
    const brand = (i.brands as unknown as { name: string })?.name ?? "";
    return (
      i.invoice_number.toLowerCase().includes(q.toLowerCase()) ||
      brand.toLowerCase().includes(q.toLowerCase())
    );
  });

  const statuses: (InvoiceStatus | "all")[] = ["all", "draft", "sent", "paid", "overdue", "cancelled"];

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="font-[family-name:var(--font-display)] text-2xl font-semibold text-ink">Invoices</h1>
        <Link href="/invoices/new"><Button>New invoice</Button></Link>
      </div>

      <div className="flex flex-wrap items-center gap-2">
        <form className="flex-1 min-w-52">
          <input
            name="q"
            defaultValue={q}
            placeholder="Search by number or brand"
            className="w-full rounded-xl border border-line bg-card px-4 py-2 text-sm placeholder:text-ink-2/60 focus:border-green focus:outline-none"
          />
        </form>
        <div className="flex gap-1.5 overflow-x-auto">
          {statuses.map((s) => (
            <Link
              key={s}
              href={s === "all" ? "/invoices" : `/invoices?status=${s}`}
              className={`whitespace-nowrap rounded-full border px-3 py-1 text-xs font-medium ${
                (status ?? "all") === s
                  ? "border-green bg-tint text-green"
                  : "border-line text-ink-2 hover:border-green"
              }`}
            >
              {s === "all" ? "All" : s.charAt(0).toUpperCase() + s.slice(1)}
            </Link>
          ))}
        </div>
      </div>

      {filtered.length === 0 ? (
        <EmptyState
          message="No invoices yet. When you close your first brand deal, this is where it lives."
          ctaLabel="Create your first invoice"
          ctaHref="/invoices/new"
        />
      ) : (
        <div className="overflow-x-auto rounded-2xl border border-line bg-card">
          <table className="w-full text-[15px]">
            <thead>
              <tr className="border-b border-line text-left text-[13px] text-ink-2">
                <th className="px-5 py-3 font-medium">Invoice</th>
                <th className="px-5 py-3 font-medium">Brand</th>
                <th className="hidden px-5 py-3 font-medium sm:table-cell">Issued</th>
                <th className="hidden px-5 py-3 font-medium sm:table-cell">Due</th>
                <th className="px-5 py-3 font-medium">Status</th>
                <th className="px-5 py-3 text-right font-medium">Amount</th>
              </tr>
            </thead>
            <tbody>
              {filtered.map((inv) => {
                const effectiveStatus: InvoiceStatus =
                  inv.status === "sent" && inv.due_date < today ? "overdue" : (inv.status as InvoiceStatus);
                return (
                  <tr key={inv.id} className="border-b border-line last:border-0 hover:bg-tint/40">
                    <td className="px-5 py-3.5">
                      <Link href={`/invoices/${inv.id}`} className="money text-sm text-ink underline-offset-2 hover:underline">
                        {inv.invoice_number}
                      </Link>
                    </td>
                    <td className="px-5 py-3.5 text-ink">{(inv.brands as unknown as { name: string })?.name}</td>
                    <td className="money hidden px-5 py-3.5 text-sm text-ink-2 sm:table-cell">{formatDate(inv.issue_date)}</td>
                    <td className="money hidden px-5 py-3.5 text-sm text-ink-2 sm:table-cell">{formatDate(inv.due_date)}</td>
                    <td className="px-5 py-3.5"><StatusPill status={effectiveStatus} /></td>
                    <td className="px-5 py-3.5 text-right"><MoneyAmount amount={Number(inv.total)} cents /></td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
