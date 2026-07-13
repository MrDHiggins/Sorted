"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Logo } from "@/components/domain/logo";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select } from "@/components/ui/select";
import { saveProfileStep, saveTaxSetup, completeOnboarding } from "@/lib/actions/profile";

export default function OnboardingPage() {
  const [step, setStep] = useState(1);
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const router = useRouter();

  async function submitStep1(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setBusy(true); setError(null);
    const res = await saveProfileStep(new FormData(e.currentTarget));
    setBusy(false);
    if (res.error) return setError(res.error);
    setStep(2);
  }

  async function submitStep2(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setBusy(true); setError(null);
    const res = await saveTaxSetup(new FormData(e.currentTarget));
    setBusy(false);
    if (res.error) return setError(res.error);
    await completeOnboarding();
    setStep(3);
  }

  async function skip() {
    // Skippable — the app shell nags until it's done.
    router.push("/dashboard");
  }

  return (
    <main className="mx-auto min-h-dvh max-w-xl px-4 py-10">
      <div className="mb-8 flex items-center justify-between">
        <Logo className="text-2xl" />
        <span className="money text-xs text-ink-2">Step {step} of 3</span>
      </div>

      {step === 1 && (
        <form onSubmit={submitStep1} className="space-y-5">
          <h1 className="font-[family-name:var(--font-display)] text-3xl font-semibold text-ink">About you</h1>
          <p className="text-[15px] text-ink-2">This is what brands and SARS will see on your invoices and media kit.</p>
          <div>
            <Label htmlFor="creator_name">Creator name</Label>
            <Input id="creator_name" name="creator_name" required placeholder="Lerato Mokoena" autoFocus />
          </div>
          <div>
            <Label htmlFor="handle">Handle <span className="text-ink-2/70">(your public media kit link)</span></Label>
            <div className="flex items-center gap-2">
              <span className="money text-sm text-ink-2">sorted.co.za/kit/</span>
              <Input id="handle" name="handle" required placeholder="leratomakes" pattern="[a-z0-9_\.]{3,30}" />
            </div>
          </div>
          <div>
            <Label htmlFor="primary_platform">Primary platform</Label>
            <Select id="primary_platform" name="primary_platform" defaultValue="instagram">
              <option value="instagram">Instagram</option>
              <option value="tiktok">TikTok</option>
              <option value="youtube">YouTube</option>
              <option value="other">Other</option>
            </Select>
          </div>
          <div>
            <Label>Follower counts <span className="text-ink-2/70">(optional — powers your media kit)</span></Label>
            <div className="grid grid-cols-3 gap-3">
              <Input name="instagram" type="number" min={0} placeholder="Instagram" className="money" />
              <Input name="tiktok" type="number" min={0} placeholder="TikTok" className="money" />
              <Input name="youtube" type="number" min={0} placeholder="YouTube" className="money" />
            </div>
          </div>
          <div>
            <Label htmlFor="city">City</Label>
            <Select id="city" name="city" defaultValue="johannesburg">
              <option value="cape_town">Cape Town</option>
              <option value="johannesburg">Johannesburg</option>
              <option value="durban">Durban</option>
              <option value="pretoria">Pretoria</option>
              <option value="other">Somewhere else in SA</option>
            </Select>
          </div>
          {error && <p className="text-sm text-danger">{error}</p>}
          <div className="flex items-center justify-between pt-2">
            <button type="button" onClick={skip} className="text-sm text-ink-2 underline underline-offset-2">Skip for now</button>
            <Button disabled={busy}>{busy ? "Saving…" : "Next"}</Button>
          </div>
        </form>
      )}

      {step === 2 && (
        <form onSubmit={submitStep2} className="space-y-5">
          <h1 className="font-[family-name:var(--font-display)] text-3xl font-semibold text-ink">Your tax setup</h1>
          <p className="text-[15px] text-ink-2">We use this to prepare SARS-compliant invoices. You can add it any time.</p>
          <div>
            <Label htmlFor="sa_tax_number">SA tax number <span className="text-ink-2/70">(optional, recommended)</span></Label>
            <Input id="sa_tax_number" name="sa_tax_number" className="money" placeholder="0123456789" />
          </div>
          <label className="flex items-center gap-2.5 text-[15px] text-ink">
            <input type="checkbox" name="is_vat_registered" className="accent-[#1C5C41]"
              onChange={(e) => {
                const el = document.getElementById("vat-row");
                if (el) el.style.display = e.target.checked ? "block" : "none";
              }} />
            I'm VAT registered
          </label>
          <div id="vat-row" style={{ display: "none" }}>
            <Label htmlFor="vat_number">VAT number</Label>
            <Input id="vat_number" name="vat_number" className="money" placeholder="4123456789" />
          </div>
          <fieldset className="rounded-2xl border border-line p-4">
            <legend className="px-1 text-[13px] font-medium text-ink-2">Banking details for your invoice footer (optional)</legend>
            <div className="grid gap-3 sm:grid-cols-2">
              <Input name="bank" placeholder="Bank (e.g. Capitec)" />
              <Input name="account_holder" placeholder="Account holder" />
              <Input name="account_number" placeholder="Account number" className="money" />
              <Input name="branch_code" placeholder="Branch code" className="money" />
            </div>
          </fieldset>
          {error && <p className="text-sm text-danger">{error}</p>}
          <div className="flex items-center justify-between pt-2">
            <button type="button" onClick={skip} className="text-sm text-ink-2 underline underline-offset-2">Skip for now</button>
            <Button disabled={busy}>{busy ? "Saving…" : "Finish"}</Button>
          </div>
        </form>
      )}

      {step === 3 && (
        <div className="space-y-6 pt-6 text-center">
          {/* No confetti. One brass dot of "done". */}
          <span className="mx-auto block h-3 w-3 rounded-full bg-gold" aria-hidden />
          <h1 className="font-[family-name:var(--font-display)] text-3xl font-semibold text-ink">You&rsquo;re in.</h1>
          <p className="mx-auto max-w-sm text-[15px] text-ink-2">
            Your details are saved. From here, every invoice you send keeps your tax estimate current on its own.
          </p>
          <div className="flex justify-center gap-3">
            <Link href="/invoices/new"><Button size="lg">Send your first invoice</Button></Link>
            <Link href="/media-kit"><Button variant="ghost" size="lg">See your media kit</Button></Link>
          </div>
        </div>
      )}
    </main>
  );
}
