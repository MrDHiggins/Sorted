"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { createClient } from "@/lib/supabase/client";
import { AuthCard } from "@/components/domain/auth-card";
import { GoogleButton } from "@/components/domain/google-button";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

export default function SignupPage() {
  const router = useRouter();
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = new FormData(e.currentTarget);
    if (!form.get("terms")) {
      setError("You'll need to accept the terms and privacy policy first.");
      return;
    }
    setBusy(true);
    setError(null);
    const supabase = createClient();
    const { error } = await supabase.auth.signUp({
      email: String(form.get("email")),
      password: String(form.get("password")),
      options: { emailRedirectTo: `${window.location.origin}/auth/callback` },
    });
    setBusy(false);
    if (error) {
      setError(
        error.message.includes("already registered")
          ? "That email already has an account — log in instead."
          : "That didn't work. Check your email and try a password of 8+ characters.",
      );
      return;
    }
    router.push("/onboarding");
  }

  return (
    <AuthCard title="Create your account" sub="Invoicing, tax and your media kit — sorted.">
      <form onSubmit={onSubmit} className="space-y-4">
        <div>
          <Label htmlFor="email">Email</Label>
          <Input id="email" name="email" type="email" autoComplete="email" required placeholder="you@gmail.com" />
        </div>
        <div>
          <Label htmlFor="password">Password</Label>
          <Input id="password" name="password" type="password" autoComplete="new-password" minLength={8} required />
        </div>
        <label className="flex items-start gap-2.5 text-sm text-ink-2">
          <input type="checkbox" name="terms" className="mt-1 accent-[#1C5C41]" />
          <span>
            I accept the <Link href="/terms" className="underline underline-offset-2">Terms</Link> and{" "}
            <Link href="/privacy" className="underline underline-offset-2">Privacy Policy</Link>.
          </span>
        </label>
        {error && <p className="text-sm text-danger">{error}</p>}
        <Button className="w-full" disabled={busy}>{busy ? "Creating account…" : "Create account"}</Button>
      </form>
      <div className="my-4 flex items-center gap-3 text-xs text-ink-2">
        <span className="h-px flex-1 bg-line" />or<span className="h-px flex-1 bg-line" />
      </div>
      <GoogleButton label="Sign up with Google" />
      <p className="mt-5 text-center text-sm text-ink-2">
        Already have an account?{" "}
        <Link href="/login" className="text-green underline underline-offset-2">Log in</Link>
      </p>
    </AuthCard>
  );
}
