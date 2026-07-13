import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { sendWelcomeEmail } from "@/lib/email";

export async function GET(request: Request) {
  const { searchParams, origin } = new URL(request.url);
  const code = searchParams.get("code");
  const next = searchParams.get("next") ?? "/dashboard";

  if (code) {
    const supabase = await createClient();
    const { data, error } = await supabase.auth.exchangeCodeForSession(code);
    if (!error && data.user) {
      // New user (first session)? Route to onboarding and send the welcome email.
      const { data: profile } = await supabase
        .from("users_profile")
        .select("onboarding_completed_at, creator_name")
        .eq("id", data.user.id)
        .single();
      if (!profile?.onboarding_completed_at) {
        if (!profile?.creator_name) sendWelcomeEmail(data.user.id).catch(() => {});
        return NextResponse.redirect(`${origin}/onboarding`);
      }
      return NextResponse.redirect(`${origin}${next}`);
    }
  }
  return NextResponse.redirect(`${origin}/login`);
}
