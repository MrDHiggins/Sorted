"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Dialog } from "@/components/ui/dialog";
import { StatusPill } from "@/components/domain/status-pill";
import { InvoicePreview } from "@/components/domain/invoice-wizard";
import { toast } from "@/components/ui/toaster";
import { markInvoicePaid, deleteInvoice, duplicateInvoice, setInvoiceStatus } from "@/lib/actions/invoices";
import { whatsappReminderText } from "@/lib/whatsapp";
import { formatDateTime, todayISO } from "@/lib/format";
import type { Invoice, InvoiceStatus } from "@/lib/db.types";

export function InvoiceDetail({
  invoice,
  profile,
}: {
  invoice: Invoice;
  profile: {
    creator_name: string | null;
    sa_tax_number: string | null;
    vat_number: string | null;
    is_vat_registered: boolean;
    banking_details: Record<string, string> | null;
    contact_email: string | null;
  };
}) {
  const router = useRouter();
  const [payOpen, setPayOpen] = useState(false);
  const [deleteOpen, setDeleteOpen] = useState(false);
  const [busy, setBusy] = useState(false);

  const brand = invoice.brands!;
  const effectiveStatus: InvoiceStatus =
    invoice.status === "sent" && invoice.due_date < todayISO() ? "overdue" : invoice.status;

  async function copyReminder() {
    const text = whatsappReminderText({
      contactPerson: brand.contact_person,
      brandName: brand.name,
      invoiceNumber: invoice.invoice_number,
      total: Number(invoice.total),
      dueDate: invoice.due_date,
    });
    await navigator.clipboard.writeText(text);
    toast("Reminder copied — paste it into WhatsApp.");
  }

  async function markPaid(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setBusy(true);
    const date = String(new FormData(e.currentTarget).get("paid_date"));
    const res = await markInvoicePaid(invoice.id, date);
    setBusy(false);
    if (res.error) return toast(res.error);
    setPayOpen(false);
    toast(`${invoice.invoice_number} marked as paid.`);
    router.refresh();
  }

  const timeline: { label: string; at: string | null }[] = [
    { label: "Created as draft", at: invoice.created_at },
    { label: "Sent", at: invoice.sent_at },
    { label: "Paid", at: invoice.paid_at },
  ];

  return (
    <div className="mx-auto max-w-2xl space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <h1 className="money text-xl text-ink">{invoice.invoice_number}</h1>
          <StatusPill status={effectiveStatus} />
        </div>
        <div className="flex flex-wrap gap-2">
          {invoice.status !== "paid" && invoice.status !== "cancelled" && (
            <Button size="sm" onClick={() => setPayOpen(true)}>Mark as paid</Button>
          )}
          {invoice.status === "draft" && (
            <Button size="sm" variant="ghost" onClick={async () => {
              await setInvoiceStatus(invoice.id, "sent");
              toast(`Sent to ${brand.name}.`);
              router.refresh();
            }}>Send</Button>
          )}
          {(effectiveStatus === "sent" || effectiveStatus === "overdue") && (
            <Button size="sm" variant="ghost" onClick={copyReminder}>Copy WhatsApp reminder</Button>
          )}
          <a href={`/api/export?type=invoice-pdf&id=${invoice.id}`}>
            <Button size="sm" variant="ghost">Download PDF</Button>
          </a>
          <Button size="sm" variant="ghost" onClick={async () => {
            const res = await duplicateInvoice(invoice.id);
            if (res.id) { toast("Duplicated as a new draft."); router.push(`/invoices/${res.id}`); }
          }}>Duplicate</Button>
          <Button size="sm" variant="danger" onClick={() => setDeleteOpen(true)}>Delete</Button>
        </div>
      </div>

      <InvoicePreview
        creator={{
          name: profile.creator_name ?? "",
          taxNumber: profile.sa_tax_number,
          vatNumber: profile.vat_number,
          email: profile.contact_email,
          banking: profile.banking_details,
        }}
        brandName={brand.name}
        invoiceNumber={invoice.invoice_number}
        issueDate={invoice.issue_date}
        dueDate={invoice.due_date}
        lines={(invoice.invoice_line_items ?? [])
          .sort((a, b) => a.position - b.position)
          .map((l) => ({
            description: l.description,
            quantity: l.quantity,
            unit_price: Number(l.unit_price),
            usage_rights_period: l.usage_rights_period ?? "",
          }))}
        subtotal={Number(invoice.subtotal)}
        vat={Number(invoice.vat_amount)}
        total={Number(invoice.total)}
        isVatRegistered={profile.is_vat_registered}
        notes={invoice.notes ?? ""}
      />

      {/* Status timeline */}
      <section className="rounded-2xl border border-line bg-card px-6 py-5">
        <h2 className="mb-3 text-[15px] font-medium text-ink">Timeline</h2>
        <ul className="space-y-2.5">
          {timeline.map((t) => (
            <li key={t.label} className="flex items-center gap-3 text-[15px]">
              <span className={`h-2 w-2 rounded-full ${t.at ? "bg-gold" : "bg-line"}`} />
              <span className={t.at ? "text-ink" : "text-ink-2/60"}>{t.label}</span>
              {t.at && <span className="money ml-auto text-xs text-ink-2">{formatDateTime(t.at)}</span>}
            </li>
          ))}
        </ul>
      </section>

      {/* Payment received modal */}
      <Dialog open={payOpen} onClose={() => setPayOpen(false)} title="Payment received">
        <form onSubmit={markPaid} className="space-y-4">
          <div>
            <Label htmlFor="paid_date">When did it land?</Label>
            <Input id="paid_date" name="paid_date" type="date" className="money" defaultValue={todayISO()} required />
          </div>
          <Button className="w-full" disabled={busy}>{busy ? "Saving…" : "Mark as paid"}</Button>
        </form>
      </Dialog>

      {/* Delete confirmation */}
      <Dialog open={deleteOpen} onClose={() => setDeleteOpen(false)} title={`Delete ${invoice.invoice_number}?`}>
        <p className="text-[15px] text-ink-2">
          This removes the invoice and its line items for good. If it was paid, your tax estimate will update.
        </p>
        <div className="mt-5 flex justify-end gap-2">
          <Button variant="ghost" onClick={() => setDeleteOpen(false)}>Keep it</Button>
          <Button variant="danger" onClick={async () => {
            await deleteInvoice(invoice.id);
            toast("Invoice deleted.");
            router.push("/invoices");
          }}>Delete invoice</Button>
        </div>
      </Dialog>
    </div>
  );
}
