"use server";

import { createClient } from "@/lib/supabase/server";
import { profileSchema, taxSetupSchema } from "@/lib/schemas";
import { revalidatePath } from "next/cache";

export async function saveProfileStep(formData: FormData) {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return { error: "Please log in again." };

  const parsed = profileSchema.safeParse({
    creator_name: formData.get("creator_name"),
    handle: formData.get("handle"),
    primary_platform: formData.get("primary_platform"),
    follower_counts: {
      instagram: formData.get("instagram") || 0,
      tiktok: formData.get("tiktok") || 0,
      youtube: formData.get("youtube") || 0,
    },
    city: formData.get("city"),
  });
  if (!parsed.success) return { error: parsed.error.issues[0].message };

  const { error } = await supabase
    .from("users_profile")
    .update(parsed.data)
    .eq("id", user.id);
  if (error) {
    if (error.code === "23505") return { error: "That handle is taken — try another." };
    return { error: "That didn't save. Give it another go." };
  }
  revalidatePath("/onboarding");
  return { ok: true };
}

export async function saveTaxSetup(formData: FormData) {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return { error: "Please log in again." };

  const parsed = taxSetupSchema.safeParse({
    sa_tax_number: formData.get("sa_tax_number"),
    is_vat_registered: formData.get("is_vat_registered") === "on",
    vat_number: formData.get("vat_number"),
    banking_details: {
      bank: formData.get("bank") || undefined,
      account_holder: formData.get("account_holder") || undefined,
      account_number: formData.get("account_number") || undefined,
      branch_code: formData.get("branch_code") || undefined,
    },
  });
  if (!parsed.success) return { error: parsed.error.issues[0].message };

  const { error } = await supabase.from("users_profile").update(parsed.data).eq("id", user.id);
  if (error) return { error: "That didn't save. Give it another go." };
  revalidatePath("/settings");
  return { ok: true };
}

export async function completeOnboarding() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return { error: "Please log in again." };
  await supabase
    .from("users_profile")
    .update({ onboarding_completed_at: new Date().toISOString() })
    .eq("id", user.id);
  revalidatePath("/dashboard");
  return { ok: true };
}
