import { NextResponse } from "next/server";
import { Resend } from "resend";
import { createServiceClient } from "@/lib/supabase/server";
import Provisional14dEmail from "../../../../../emails/provisional-14d";
import Provisional3dEmail from "../../../../../emails/provisional-3d";
import InvoiceOverdueEmail from "../../../../../emails/invoice-overdue";
import { provisionalDeadlines, currentTaxYear } from "@/lib/sa-tax";
import type { TaxSnapshot } from "@/lib/sa-tax";

/**
 * Vercel Cron — runs daily at 06:00 SAST (04:00 UTC). vercel.json schedules it.
 * Sends: provisional tax reminders at T-14 and T-3, and overdue-invoice nudges
 * the day an invoice tips overdue. Protected by CRON_SECRET.
 */
export async function GET(request: Request) {
  if (request.headers.get("authorization") !== `Bearer ${process.env.CRON_SECRET}`) {
    return NextResponse.json({ error: "unauthorised" }, { status: 401 });
  }
  const resendKey = process.env.RESEND_API_KEY;
  if (!resendKey) return NextResponse.json({ ok: true, skipped: "no RESEND_API_KEY" });
  const resend = new Resend(resendKey);
  const from = process.env.RESEND_FROM ?? "sorted. <hello@sorted.co.za>";
  const supabase = createServiceClient();

  const today = new Date().toISOString().slice(0, 10);
  const taxYear = currentTaxYear();
  const { first, second } = provisionalDeadlines(taxYear);
  const daysTo = (d: string) =>
    Math.round((new Date(d + "T00:00:00Z").getTime() - new Date(today + "T00:00:00Z").getTime()) / 86_400_000);

  const rand = (n: number) => "R" + n.toLocaleString("en-ZA", { maximumFractionDigits: 0 }).replace(/\s/g, ",");
  const nice = (d: string) => new Date(d + "T12:00:00").toLocaleDateString("en-ZA", { day: "numeric", month: "short", year: "numeric" });
  let sent = 0;

  // Provisional reminders at exactly 14 and 3 days out.
  for (const deadline of [first, second]) {
    const days = daysTo(deadline);
    if (days !== 14 && days !== 3) continue;
    const isAug = deadline === first;
    const { data: users } = await supabase
      .from("users_profile")
      .select("contact_email, latest_tax_snapshot")
      .not("latest_tax_snapshot", "is", null);
    for (const u of users ?? []) {
      const snap = u.latest_tax_snapshot as TaxSnapshot;
      const amount = isAug ? snap.estimated_provisional_payment_aug : snap.estimated_provisional_payment_feb;
      if (!u.contact_email || amount <= 0) continue;
      const props = { amount: rand(amount), deadline: nice(deadline) };
      await resend.emails.send({
        from, to: u.contact_email,
        subject: days === 14 ? "Provisional tax — 14 days out" : "Provisional tax — 3 days to go",
        react: days === 14 ? Provisional14dEmail(props) : Provisional3dEmail(props),
      });
      sent++;
    }
  }

  // Invoices that tipped overdue today: flag them + nudge the creator.
  const { data: newlyOverdue } = await supabase
    .from("invoices")
    .select("id, invoice_number, total, due_date, user_id, brands(name, contact_person)")
    .eq("status", "sent")
    .lt("due_date", today);
  for (const inv of newlyOverdue ?? []) {
    await supabase.from("invoices").update({ status: "overdue" }).eq("id", inv.id);
    if (inv.due_date !== new Date(Date.now() - 86_400_000).toISOString().slice(0, 10)) continue; // nudge once, day one
    const { data: owner } = await supabase
      .from("users_profile").select("contact_email").eq("id", inv.user_id).single();
    if (!owner?.contact_email) continue;
    const brand = inv.brands as unknown as { name: string; contact_person: string | null };
    await resend.emails.send({
      from, to: owner.contact_email,
      subject: `${inv.invoice_number} is overdue — here's a nudge ready to send`,
      react: InvoiceOverdueEmail({
        invoiceNumber: inv.invoice_number,
        brandName: brand?.name ?? "the brand",
        contactPerson: brand?.contact_person ?? "there",
        total: "R" + Number(inv.total).toLocaleString("en-ZA", { minimumFractionDigits: 2 }).replace(/\s/g, ","),
        dueDate: nice(inv.due_date),
      }),
    });
    sent++;
  }

  return NextResponse.json({ ok: true, sent });
}
