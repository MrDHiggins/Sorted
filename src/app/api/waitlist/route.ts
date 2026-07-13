"use server"

import { NextResponse } from "next/server";
import { createClient } from "@supabase/supabase-js";
import { waitlistSchema } from "@/lib/schemas";
import { sendWaitlistConfirmation } from "@/lib/email";
import { env } from "node:process";

export async function POST(request: Request) {
  const body = await request.json().catch(() => null);
  const parsed = waitlistSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: parsed.error.issues[0].message }, { status: 400 });
  }

  if (!env.NEXT_PUBLIC_SUPABASE_URL || !env.NEXT_PUBLIC_SUPABASE_ANON_KEY) {
    return NextResponse.json({ error: "That didn't go through. Try again in a moment." }, { status: 500 });
  }

  try {
    // Anon key + RLS insert policy — exactly the surface the landing page needs.
    const supabase = createClient(
      env.NEXT_PUBLIC_SUPABASE_URL,
      env.NEXT_PUBLIC_SUPABASE_ANON_KEY,
    );

    const { error } = await supabase.from("waitlist_signups").insert(parsed.data);
    if (error && error.code !== "23505") {
      console.error("waitlist insert error:", error);
      return NextResponse.json({ error: "That didn't go through. Try again in a moment." }, { status: 500 });
    }
    // Duplicate email = already on the list = success from the person's point of view.
    if (!error) sendWaitlistConfirmation(parsed.data.email, parsed.data.name || null).catch(() => {});
    return NextResponse.json({ ok: true });
  } catch (e) {
    console.error("waitlist route error:", e);
    return NextResponse.json({ error: "That didn't go through. Try again in a moment." }, { status: 500 });
  }
}
