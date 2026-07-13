"use server";

import { createClient } from "@/lib/supabase/server";
import { brandSchema } from "@/lib/schemas";
import { revalidatePath } from "next/cache";

export async function upsertBrand(formData: FormData) {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return { error: "Please log in again." };

  const parsed = brandSchema.safeParse(Object.fromEntries(formData));
  if (!parsed.success) return { error: parsed.error.issues[0].message };

  const id = formData.get("id") as string | null;
  const payload = { ...parsed.data, user_id: user.id };

  const { data, error } = id
    ? await supabase.from("brands").update(payload).eq("id", id).select().single()
    : await supabase.from("brands").insert(payload).select().single();

  if (error) return { error: "That brand didn't save. Give it another go." };
  revalidatePath("/brands");
  return { ok: true, brand: data };
}

export async function deleteBrand(id: string) {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return { error: "Please log in again." };

  // Blocked if invoices exist — surface which ones.
  const { data: invoices } = await supabase
    .from("invoices")
    .select("invoice_number")
    .eq("brand_id", id)
    .limit(5);

  if (invoices && invoices.length > 0) {
    return {
      error: `This brand has invoices (${invoices.map((i) => i.invoice_number).join(", ")}). Reassign those first, then delete.`,
    };
  }

  const { error } = await supabase.from("brands").delete().eq("id", id);
  if (error) return { error: "Couldn't delete that brand. Try again." };
  revalidatePath("/brands");
  return { ok: true };
}
