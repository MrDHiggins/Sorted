import { createClient } from "@/lib/supabase/server";
import { nextInvoiceNumber } from "@/lib/actions/invoices";
import { InvoiceWizard } from "@/components/domain/invoice-wizard";
import { todayISO } from "@/lib/format";

export default async function NewInvoicePage() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();

  const [{ data: brands }, { data: profile }, suggestedNumber] = await Promise.all([
    supabase.from("brands").select("id, name, contact_person").eq("user_id", user!.id).order("name"),
    supabase.from("users_profile").select("is_vat_registered, creator_name, banking_details, sa_tax_number, vat_number, contact_email").eq("id", user!.id).single(),
    nextInvoiceNumber(),
  ]);

  const issue = todayISO();
  const due = new Date(Date.now() + 30 * 86_400_000).toISOString().slice(0, 10);

  return (
    <InvoiceWizard
      brands={brands ?? []}
      isVatRegistered={Boolean(profile?.is_vat_registered)}
      suggestedNumber={suggestedNumber}
      defaultIssueDate={issue}
      defaultDueDate={due}
      creator={{
        name: profile?.creator_name ?? "",
        taxNumber: profile?.sa_tax_number ?? null,
        vatNumber: profile?.vat_number ?? null,
        email: profile?.contact_email ?? null,
        banking: profile?.banking_details ?? null,
      }}
    />
  );
}
