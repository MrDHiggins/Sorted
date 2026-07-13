"use server";

import { createClient } from "@/lib/supabase/server";
import { invoiceSchema } from "@/lib/schemas";
import { revalidatePath } from "next/cache";
import { sendFirstInvoiceEmail } from "@/lib/email";

/** Next number in the user's sequence: INV-0027 → INV-0028. */
export async function nextInvoiceNumber(): Promise<string> {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return "INV-0001";
  const { data } = await supabase
    .from("invoices")
    .select("invoice_number")
    .eq("user_id", user.id)
    .order("created_at", { ascending: false })
    .limit(1);
  const last = data?.[0]?.invoice_number;
  const n = last?.match(/(\d+)$/)?.[1];
  const next = n ? String(Number(n) + 1).padStart(Math.max(4, n.length), "0") : "0001";
  return `INV-${next}`;
}

type SaveResult = { ok?: true; error?: string; id?: string };

export async function saveInvoice(
  payload: unknown,
  opts: { draftId?: string | null; send?: boolean },
): Promise<SaveResult> {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return { error: "Please log in again." };

  const parsed = invoiceSchema.safeParse(payload);
  if (!parsed.success) return { error: parsed.error.issues[0].message };
  const inv = parsed.data;

  // Server computes money — never trust client totals.
  const { data: profile } = await supabase
    .from("users_profile")
    .select("is_vat_registered")
    .eq("id", user.id)
    .single();

  const subtotal = inv.line_items.reduce((s, l) => s + l.quantity * l.unit_price, 0);
  const vatAmount = profile?.is_vat_registered ? Math.round(subtotal * 0.15 * 100) / 100 : 0;
  const total = subtotal + vatAmount;

  const record = {
    user_id: user.id,
    brand_id: inv.brand_id,
    invoice_number: inv.invoice_number,
    issue_date: inv.issue_date,
    due_date: inv.due_date,
    notes: inv.notes || null,
    subtotal,
    vat_amount: vatAmount,
    total,
    status: opts.send ? ("sent" as const) : ("draft" as const),
    sent_at: opts.send ? new Date().toISOString() : null,
  };

  const { data: saved, error } = opts.draftId
    ? await supabase.from("invoices").update(record).eq("id", opts.draftId).select().single()
    : await supabase.from("invoices").insert(record).select().single();

  if (error) {
    if (error.code === "23505")
      return { error: `You've already used ${inv.invoice_number}. Try the next number.` };
    return { error: "The invoice didn't save. Your details are still here — try again." };
  }

  // Replace line items wholesale (draft autosave keeps this simple and correct).
  await supabase.from("invoice_line_items").delete().eq("invoice_id", saved.id);
  const { error: liError } = await supabase.from("invoice_line_items").insert(
    inv.line_items.map((l, i) => ({
      user_id: user.id,
      invoice_id: saved.id,
      description: l.description,
      quantity: l.quantity,
      unit_price: l.unit_price,
      usage_rights_period: l.usage_rights_period || null,
      position: i,
    })),
  );
  if (liError) return { error: "The line items didn't save. Try again." };

  if (opts.send) {
    // First invoice ever? Send the celebration email.
    const { count } = await supabase
      .from("invoices")
      .select("id", { count: "exact", head: true })
      .eq("user_id", user.id)
      .not("sent_at", "is", null);
    if (count === 1) sendFirstInvoiceEmail(user.id).catch(() => {});
  }

  revalidatePath("/invoices");
  revalidatePath("/dashboard");
  return { ok: true, id: saved.id };
}

export async function markInvoicePaid(id: string, paidDate: string) {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return { error: "Please log in again." };
  const { error } = await supabase
    .from("invoices")
    .update({ status: "paid", paid_at: new Date(paidDate + "T12:00:00Z").toISOString() })
    .eq("id", id);
  if (error) return { error: "Couldn't mark that as paid. Try again." };
  // DB trigger queues the tax recalculation.
  revalidatePath("/invoices");
  revalidatePath("/dashboard");
  revalidatePath("/tax");
  return { ok: true };
}

export async function setInvoiceStatus(id: string, status: "sent" | "cancelled" | "overdue") {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return { error: "Please log in again." };
  const patch: Record<string, unknown> = { status };
  if (status === "sent") patch.sent_at = new Date().toISOString();
  const { error } = await supabase.from("invoices").update(patch).eq("id", id);
  if (error) return { error: "That didn't update. Try again." };
  revalidatePath("/invoices");
  return { ok: true };
}

export async function deleteInvoice(id: string) {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return { error: "Please log in again." };
  const { error } = await supabase.from("invoices").delete().eq("id", id);
  if (error) return { error: "Couldn't delete that invoice. Try again." };
  revalidatePath("/invoices");
  return { ok: true };
}

export async function duplicateInvoice(id: string): Promise<SaveResult> {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return { error: "Please log in again." };

  const { data: source } = await supabase
    .from("invoices")
    .select("*, invoice_line_items(*)")
    .eq("id", id)
    .single();
  if (!source) return { error: "That invoice is gone." };

  const number = await nextInvoiceNumber();
  const today = new Date().toISOString().slice(0, 10);
  const due = new Date(Date.now() + 30 * 86_400_000).toISOString().slice(0, 10);

  const { data: copy, error } = await supabase
    .from("invoices")
    .insert({
      user_id: user.id,
      brand_id: source.brand_id,
      invoice_number: number,
      issue_date: today,
      due_date: due,
      notes: source.notes,
      subtotal: source.subtotal,
      vat_amount: source.vat_amount,
      total: source.total,
      status: "draft",
    })
    .select()
    .single();
  if (error || !copy) return { error: "Couldn't duplicate. Try again." };

  await supabase.from("invoice_line_items").insert(
    (source.invoice_line_items ?? []).map((l: { description: string; quantity: number; unit_price: number; usage_rights_period: string | null; position: number }) => ({
      user_id: user.id,
      invoice_id: copy.id,
      description: l.description,
      quantity: l.quantity,
      unit_price: l.unit_price,
      usage_rights_period: l.usage_rights_period,
      position: l.position,
    })),
  );
  revalidatePath("/invoices");
  return { ok: true, id: copy.id };
}
