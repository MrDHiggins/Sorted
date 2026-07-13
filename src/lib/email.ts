/**
 * Resend wiring. Templates live in /emails and preview with `npm run email:dev`.
 * Every send is fire-and-forget from the caller's perspective (`.catch`),
 * because an email must never block an invoice.
 */
import { Resend } from "resend";
import { createServiceClient } from "@/lib/supabase/server";
import WelcomeEmail from "../../emails/welcome";
import WaitlistConfirmationEmail from "../../emails/waitlist-confirmation";
import FirstInvoiceEmail from "../../emails/first-invoice";

const from = process.env.RESEND_FROM ?? "sorted. <hello@sorted.co.za>";

function client() {
  const key = process.env.RESEND_API_KEY;
  return key ? new Resend(key) : null;
}

export async function sendWelcomeEmail(userId: string) {
  const resend = client();
  if (!resend) return;
  const supabase = createServiceClient();
  const { data } = await supabase.from("users_profile").select("contact_email, creator_name").eq("id", userId).single();
  if (!data?.contact_email) return;
  await resend.emails.send({
    from, to: data.contact_email,
    subject: "Welcome to Sorted",
    react: WelcomeEmail({ name: data.creator_name ?? "there" }),
  });
}

export async function sendWaitlistConfirmation(email: string, name: string | null) {
  const resend = client();
  if (!resend) return;
  await resend.emails.send({
    from, to: email,
    subject: "You're on the Sorted waitlist",
    react: WaitlistConfirmationEmail({ name }),
  });
}

export async function sendFirstInvoiceEmail(userId: string) {
  const resend = client();
  if (!resend) return;
  const supabase = createServiceClient();
  const { data: profile } = await supabase.from("users_profile").select("contact_email").eq("id", userId).single();
  const { data: invoice } = await supabase
    .from("invoices").select("invoice_number, total, brands(name)")
    .eq("user_id", userId).not("sent_at", "is", null)
    .order("sent_at", { ascending: true }).limit(1).single();
  if (!profile?.contact_email || !invoice) return;
  await resend.emails.send({
    from, to: profile.contact_email,
    subject: "Your first invoice is out the door",
    react: FirstInvoiceEmail({
      invoiceNumber: invoice.invoice_number,
      brandName: (invoice.brands as unknown as { name: string })?.name ?? "the brand",
      total: "R" + Number(invoice.total).toLocaleString("en-ZA", { minimumFractionDigits: 2 }).replace(/\s/g, ","),
    }),
  });
}

/**
 * Deadline reminders (provisional-14d, provisional-3d, invoice-overdue,
 * weekly-summary) are sent by a Vercel Cron hitting /api/cron/reminders
 * daily — see README "Scheduled emails". Templates are ready in /emails.
 */
