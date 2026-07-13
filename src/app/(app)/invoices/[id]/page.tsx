import { notFound } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { InvoiceDetail } from "@/components/domain/invoice-detail";

export default async function InvoicePage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();

  const [{ data: invoice }, { data: profile }] = await Promise.all([
    supabase
      .from("invoices")
      .select("*, brands(*), invoice_line_items(*)")
      .eq("id", id)
      .eq("user_id", user!.id)
      .single(),
    supabase
      .from("users_profile")
      .select("creator_name, sa_tax_number, vat_number, is_vat_registered, banking_details, contact_email")
      .eq("id", user!.id)
      .single(),
  ]);

  if (!invoice) notFound();

  return <InvoiceDetail invoice={invoice} profile={profile!} />;
}
