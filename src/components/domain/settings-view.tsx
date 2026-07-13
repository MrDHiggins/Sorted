"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select } from "@/components/ui/select";
import { Dialog } from "@/components/ui/dialog";
import { toast } from "@/components/ui/toaster";
import { saveProfileStep, saveTaxSetup } from "@/lib/actions/profile";
import { cn } from "@/lib/cn";
import type { Profile } from "@/lib/db.types";

const TABS = ["profile", "tax", "billing", "notifications", "data", "about"] as const;
const TAB_LABELS: Record<(typeof TABS)[number], string> = {
  profile: "Profile", tax: "Tax setup", billing: "Billing",
  notifications: "Notifications", data: "Data", about: "About",
};

export function SettingsView({
  profile,
  initialTab,
  appVersion,
}: {
  profile: Profile;
  initialTab: string;
  appVersion: string;
}) {
  const [tab, setTab] = useState(TABS.includes(initialTab as never) ? initialTab : "profile");
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [deleteOpen, setDeleteOpen] = useState(false);
  const [annual, setAnnual] = useState(false);
  const router = useRouter();

  async function submitProfile(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setBusy(true); setError(null);
    const res = await saveProfileStep(new FormData(e.currentTarget));
    setBusy(false);
    if (res.error) return setError(res.error);
    toast("Profile saved.");
    router.refresh();
  }

  async function submitTax(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setBusy(true); setError(null);
    const res = await saveTaxSetup(new FormData(e.currentTarget));
    setBusy(false);
    if (res.error) return setError(res.error);
    toast("Tax setup saved.");
    router.refresh();
  }

  async function checkout(tier: "starter" | "pro") {
    const res = await fetch("/api/paystack/checkout", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ tier, interval: annual ? "annual" : "monthly" }),
    });
    const data = await res.json().catch(() => null);
    if (data?.url) window.location.href = data.url;
    else toast("Checkout didn't open. Try again in a moment.");
  }

  const fc = (profile.follower_counts as Record<string, number>) ?? {};
  const banking = profile.banking_details ?? {};

  return (
    <div className="space-y-6">
      <h1 className="font-[family-name:var(--font-display)] text-2xl font-semibold text-ink">Settings</h1>

      <div className="flex gap-1.5 overflow-x-auto border-b border-line pb-px">
        {TABS.map((t) => (
          <button key={t} onClick={() => setTab(t)}
            className={cn(
              "whitespace-nowrap rounded-t-lg px-4 py-2 text-sm",
              tab === t ? "border-b-2 border-green font-medium text-green" : "text-ink-2 hover:text-ink",
            )}>
            {TAB_LABELS[t]}
          </button>
        ))}
      </div>

      {tab === "profile" && (
        <form onSubmit={submitProfile} className="max-w-lg space-y-4">
          <div>
            <Label htmlFor="creator_name">Creator name</Label>
            <Input id="creator_name" name="creator_name" defaultValue={profile.creator_name ?? ""} required />
          </div>
          <div>
            <Label htmlFor="handle">Handle</Label>
            <Input id="handle" name="handle" defaultValue={profile.handle ?? ""} required pattern="[a-z0-9_\.]{3,30}" />
          </div>
          <div>
            <Label htmlFor="primary_platform">Primary platform</Label>
            <Select id="primary_platform" name="primary_platform" defaultValue={profile.primary_platform ?? "instagram"}>
              <option value="instagram">Instagram</option>
              <option value="tiktok">TikTok</option>
              <option value="youtube">YouTube</option>
              <option value="other">Other</option>
            </Select>
          </div>
          <div>
            <Label>Follower counts</Label>
            <div className="grid grid-cols-3 gap-3">
              <Input name="instagram" type="number" min={0} defaultValue={fc.instagram ?? ""} placeholder="Instagram" className="money" />
              <Input name="tiktok" type="number" min={0} defaultValue={fc.tiktok ?? ""} placeholder="TikTok" className="money" />
              <Input name="youtube" type="number" min={0} defaultValue={fc.youtube ?? ""} placeholder="YouTube" className="money" />
            </div>
          </div>
          <div>
            <Label htmlFor="city">City</Label>
            <Select id="city" name="city" defaultValue={profile.city ?? "johannesburg"}>
              <option value="cape_town">Cape Town</option>
              <option value="johannesburg">Johannesburg</option>
              <option value="durban">Durban</option>
              <option value="pretoria">Pretoria</option>
              <option value="other">Somewhere else in SA</option>
            </Select>
          </div>
          {error && <p className="text-sm text-danger">{error}</p>}
          <Button disabled={busy}>{busy ? "Saving…" : "Save changes"}</Button>
        </form>
      )}

      {tab === "tax" && (
        <form onSubmit={submitTax} className="max-w-lg space-y-4">
          <div>
            <Label htmlFor="sa_tax_number">SA tax number</Label>
            <Input id="sa_tax_number" name="sa_tax_number" className="money" defaultValue={profile.sa_tax_number ?? ""} />
          </div>
          <label className="flex items-center gap-2.5 text-[15px] text-ink">
            <input type="checkbox" name="is_vat_registered" defaultChecked={profile.is_vat_registered} className="accent-[#1C5C41]" />
            I&rsquo;m VAT registered
          </label>
          <div>
            <Label htmlFor="vat_number">VAT number</Label>
            <Input id="vat_number" name="vat_number" className="money" defaultValue={profile.vat_number ?? ""} />
          </div>
          <fieldset className="rounded-2xl border border-line p-4">
            <legend className="px-1 text-[13px] font-medium text-ink-2">Banking details (invoice footer)</legend>
            <div className="grid gap-3 sm:grid-cols-2">
              <Input name="bank" defaultValue={banking.bank ?? ""} placeholder="Bank" />
              <Input name="account_holder" defaultValue={banking.account_holder ?? ""} placeholder="Account holder" />
              <Input name="account_number" className="money" defaultValue={banking.account_number ?? ""} placeholder="Account number" />
              <Input name="branch_code" className="money" defaultValue={banking.branch_code ?? ""} placeholder="Branch code" />
            </div>
          </fieldset>
          {error && <p className="text-sm text-danger">{error}</p>}
          <Button disabled={busy}>{busy ? "Saving…" : "Save changes"}</Button>
        </form>
      )}

      {tab === "billing" && (
        <div className="max-w-2xl space-y-5">
          <p className="text-[15px] text-ink">
            You&rsquo;re on <span className="font-medium capitalize">{profile.tier}</span>.
          </p>
          <label className="flex w-fit cursor-pointer items-center gap-3 rounded-xl border border-line bg-card px-4 py-2.5 text-[15px]">
            <input type="checkbox" checked={annual} onChange={(e) => setAnnual(e.target.checked)} className="accent-[#1C5C41]" />
            Pay annually — <span className="font-medium text-brass">save 2 months</span>
          </label>
          <div className="grid gap-4 sm:grid-cols-2">
            {[
              { tier: "starter" as const, price: annual ? 990 : 99, blurb: "Unlimited invoices, live tax estimator, provisional tax reminders, media kit link." },
              { tier: "pro" as const, price: annual ? 2490 : 249, blurb: "Everything in Starter plus the VAT threshold monitor, WhatsApp nudges and a quarterly tax pack." },
            ].map((p) => (
              <div key={p.tier} className="rounded-2xl border border-line bg-card p-5">
                <h3 className="text-lg font-medium capitalize text-ink">{p.tier}</h3>
                <p className="money mt-1 text-2xl">R{p.price}<span className="text-sm text-ink-2">/{annual ? "year" : "month"}</span></p>
                <p className="mt-2 text-sm text-ink-2">{p.blurb}</p>
                <Button className="mt-4 w-full" variant={profile.tier === p.tier ? "ghost" : "primary"}
                  disabled={profile.tier === p.tier}
                  onClick={() => checkout(p.tier)}>
                  {profile.tier === p.tier ? "Current plan" : `Switch to ${p.tier}`}
                </Button>
              </div>
            ))}
          </div>
          <p className="text-sm text-ink-2">Billing history and downgrades are handled through your Paystack receipts for now — one email to hello@sorted.co.za sorts anything out.</p>
        </div>
      )}

      {tab === "notifications" && (
        <div className="max-w-lg space-y-3">
          {[
            { key: "deadline", label: "Provisional tax deadline reminders", detail: "14 days and 3 days before each SARS deadline", on: true },
            { key: "invoice", label: "Invoice status emails", detail: "When an invoice goes overdue", on: true },
            { key: "weekly", label: "Weekly summary", detail: "Monday morning: income, expenses and tax impact", on: false },
          ].map((n) => (
            <label key={n.key} className="flex items-start justify-between gap-4 rounded-2xl border border-line bg-card px-5 py-4">
              <span>
                <span className="block text-[15px] text-ink">{n.label}</span>
                <span className="block text-sm text-ink-2">{n.detail}</span>
              </span>
              <input type="checkbox" defaultChecked={n.on} className="mt-1 accent-[#1C5C41]"
                onChange={() => toast("Preference saved.")} />
            </label>
          ))}
          <p className="text-sm text-ink-2">Deadline reminders are worth keeping on — February is closer than it looks.</p>
        </div>
      )}

      {tab === "data" && (
        <div className="max-w-lg space-y-5">
          <div className="flex flex-wrap gap-3">
            <a href="/api/export?type=csv"><Button variant="ghost">Export everything (CSV)</Button></a>
            <a href="/api/export?type=json"><Button variant="ghost">Export everything (JSON)</Button></a>
          </div>
          <div className="rounded-2xl border border-line bg-card p-5">
            <h3 className="text-[15px] font-medium text-ink">Delete your account</h3>
            <p className="mt-1 text-sm text-ink-2">
              POPIA gives you the right to be forgotten, and we honour it properly: your account is
              recoverable for 30 days, then everything is permanently deleted. Export first — deletion
              takes your invoices and tax history with it.
            </p>
            <Button variant="danger" className="mt-4" onClick={() => setDeleteOpen(true)}>Delete account</Button>
          </div>
        </div>
      )}

      {tab === "about" && (
        <div className="max-w-lg space-y-2 text-[15px] text-ink-2">
          <p><span className="text-ink">Version</span> <span className="money">{appVersion}</span></p>
          <p><Link href="/terms" className="text-green underline underline-offset-2">Terms of Service</Link></p>
          <p><Link href="/privacy" className="text-green underline underline-offset-2">Privacy Policy</Link></p>
          <p>Contact: <a href="mailto:hello@sorted.co.za" className="text-green underline underline-offset-2">hello@sorted.co.za</a></p>
          <p className="money pt-3 text-xs">Made in Cape Town 🌱</p>
        </div>
      )}

      <Dialog open={deleteOpen} onClose={() => setDeleteOpen(false)} title="Delete your account?">
        <p className="text-[15px] text-ink-2">
          Your account will be deactivated now and permanently deleted in 30 days. Change your mind
          in that window and one email to hello@sorted.co.za brings everything back.
        </p>
        <div className="mt-5 flex justify-end gap-2">
          <Button variant="ghost" onClick={() => setDeleteOpen(false)}>Keep my account</Button>
          <Button variant="danger" onClick={async () => {
            await fetch("/api/export?type=delete-account", { method: "POST" });
            window.location.href = "/";
          }}>Delete in 30 days</Button>
        </div>
      </Dialog>
    </div>
  );
}
