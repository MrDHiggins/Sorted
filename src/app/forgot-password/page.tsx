"use client";

import { useState } from "react";
import Link from "next/link";
import { createClient } from "@/lib/supabase/client";
import { AuthCard } from "@/components/domain/auth-card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

export default function ForgotPasswordPage() {
  const [sent, setSent] = useState(false);
  const [busy, setBusy] = useState(false);

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setBusy(true);
    const email = String(new FormData(e.currentTarget).get("email"));
    const supabase = createClient();
    await supabase.auth.resetPasswordForEmail(email, {
      redirectTo: `${window.location.origin}/auth/callback?next=/settings`,
    });
    setBusy(false);
    setSent(true); // Same response either way — don't leak which emails exist.
  }

  return (
    <AuthCard
      title="Reset your password"
      sub="Tell us your email and we'll send a reset link."
    >
      {sent ? (
        <p className="text-[15px] text-ink-2">
          If that email has a Sorted account, a reset link is on its way. Check your inbox
          (and the promotions tab — email is like that).
        </p>
      ) : (
        <form onSubmit={onSubmit} className="space-y-4">
          <div>
            <Label htmlFor="email">Email</Label>
            <Input id="email" name="email" type="email" required placeholder="you@gmail.com" />
          </div>
          <Button className="w-full" disabled={busy}>{busy ? "Sending…" : "Send reset link"}</Button>
        </form>
      )}
      <p className="mt-5 text-center text-sm text-ink-2">
        <Link href="/login" className="underline underline-offset-2">Back to log in</Link>
      </p>
    </AuthCard>
  );
}
