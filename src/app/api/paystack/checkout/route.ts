import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";

const PLANS: Record<string, string | undefined> = {
  "starter-monthly": process.env.PAYSTACK_PLAN_STARTER_MONTHLY,
  "starter-annual": process.env.PAYSTACK_PLAN_STARTER_ANNUAL,
  "pro-monthly": process.env.PAYSTACK_PLAN_PRO_MONTHLY,
  "pro-annual": process.env.PAYSTACK_PLAN_PRO_ANNUAL,
};

// Amounts in kobo-equivalent cents (ZAR): R99.00 → 9900.
const AMOUNTS: Record<string, number> = {
  "starter-monthly": 9900,
  "starter-annual": 99000,   // 12 for the price of 10 — save 2 months
  "pro-monthly": 24900,
  "pro-annual": 249000,
};

export async function POST(request: Request) {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return NextResponse.json({ error: "unauthorised" }, { status: 401 });

  const { tier, interval } = await request.json().catch(() => ({}));
  const key = `${tier}-${interval}`;
  if (!(key in AMOUNTS)) return NextResponse.json({ error: "unknown plan" }, { status: 400 });

  const res = await fetch("https://api.paystack.co/transaction/initialize", {
    method: "POST",
    headers: {
      Authorization: `Bearer ${process.env.PAYSTACK_SECRET_KEY}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      email: user.email,
      amount: AMOUNTS[key],
      currency: "ZAR",
      plan: PLANS[key], // subscription plan if configured; else once-off in test mode
      callback_url: `${process.env.NEXT_PUBLIC_APP_URL}/settings?tab=billing`,
      metadata: { user_id: user.id, tier, interval },
    }),
  });

  const data = await res.json().catch(() => null);
  if (!data?.status) {
    return NextResponse.json({ error: "Checkout didn't open. Try again in a moment." }, { status: 502 });
  }
  return NextResponse.json({ url: data.data.authorization_url });
}
