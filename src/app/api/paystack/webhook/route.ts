import { NextResponse } from "next/server";
import crypto from "node:crypto";
import { createServiceClient } from "@/lib/supabase/server";

/**
 * Paystack webhook: charge.success → upgrade tier.
 * Signature verified with HMAC-SHA512 of the raw body.
 */
export async function POST(request: Request) {
  const raw = await request.text();
  const signature = request.headers.get("x-paystack-signature");
  const expected = crypto
    .createHmac("sha512", process.env.PAYSTACK_SECRET_KEY!)
    .update(raw)
    .digest("hex");

  if (!signature || signature !== expected) {
    return NextResponse.json({ error: "bad signature" }, { status: 401 });
  }

  const event = JSON.parse(raw);
  if (event.event === "charge.success" || event.event === "subscription.create") {
    const meta = event.data?.metadata ?? {};
    const userId = meta.user_id;
    const tier = meta.tier;
    if (userId && (tier === "starter" || tier === "pro")) {
      const supabase = createServiceClient();
      await supabase.from("users_profile").update({ tier }).eq("id", userId);
    }
  }
  if (event.event === "subscription.disable") {
    const userId = event.data?.metadata?.user_id;
    if (userId) {
      const supabase = createServiceClient();
      await supabase.from("users_profile").update({ tier: "free" }).eq("id", userId);
    }
  }

  return NextResponse.json({ ok: true });
}
