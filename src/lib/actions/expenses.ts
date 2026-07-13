"use server";

import { createClient } from "@/lib/supabase/server";
import { expenseSchema } from "@/lib/schemas";
import { revalidatePath } from "next/cache";

export async function saveExpense(formData: FormData) {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return { error: "Please log in again." };

  const parsed = expenseSchema.safeParse(Object.fromEntries(formData));
  if (!parsed.success) return { error: parsed.error.issues[0].message };

  let receipt_url: string | null = null;
  const receipt = formData.get("receipt") as File | null;
  if (receipt && receipt.size > 0) {
    const path = `${user.id}/${Date.now()}-${receipt.name}`;
    const { error: upErr } = await supabase.storage.from("receipts").upload(path, receipt);
    if (!upErr) receipt_url = path;
  }

  const id = formData.get("id") as string | null;
  const payload = { ...parsed.data, user_id: user.id, ...(receipt_url ? { receipt_url } : {}) };

  const { error } = id
    ? await supabase.from("expenses").update(payload).eq("id", id)
    : await supabase.from("expenses").insert(payload);

  if (error) return { error: "That expense didn't save. Give it another go." };
  // DB trigger queues the tax recalculation.
  revalidatePath("/expenses");
  revalidatePath("/dashboard");
  revalidatePath("/tax");
  return { ok: true };
}

export async function deleteExpense(id: string) {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return { error: "Please log in again." };
  const { error } = await supabase.from("expenses").delete().eq("id", id);
  if (error) return { error: "Couldn't delete that expense. Try again." };
  revalidatePath("/expenses");
  revalidatePath("/tax");
  return { ok: true };
}
