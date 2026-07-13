"use client";

import { useState } from "react";
import { Eyebrow } from "@/components/domain/eyebrow";

export function Waitlist() {
  const [done, setDone] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  async function submit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setBusy(true); setError(null);
    const form = new FormData(e.currentTarget);
    const res = await fetch("/api/waitlist", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        email: form.get("email"),
        name: form.get("name"),
        platform: form.get("platform"),
        source: new URLSearchParams(window.location.search).get("utm_source") ?? "",
      }),
    }).catch(() => null);
    setBusy(false);
    if (!res?.ok) {
      const data = await res?.json().catch(() => null);
      return setError(data?.error ?? "That didn't go through. Try again in a moment.");
    }
    setDone(true);
  }

  const inputClass =
    "w-full rounded-xl border border-white/20 bg-white/5 px-4 py-3 text-[15px] text-white placeholder:text-[#8FA796] focus:border-gold focus:outline-none";

  return (
    <section id="waitlist" className="px-6 py-20">
      <div className="mx-auto grid max-w-6xl items-center gap-12 rounded-3xl bg-green-deep px-8 py-14 text-white md:grid-cols-[1.1fr_1fr] md:px-14">
        <div>
          <Eyebrow className="mb-3 !text-gold">Early access</Eyebrow>
          <h2 className="font-[family-name:var(--font-display)] text-3xl font-semibold md:text-4xl">Get your spot.</h2>
          <p className="mt-4 max-w-sm text-[17px] text-[#C4D6C9]">
            We&rsquo;re launching to a small group of SA creators first. Get on the list and
            we&rsquo;ll let you know when your spot opens up.
          </p>
        </div>
        {done ? (
          <div className="space-y-2">
            <span className="block h-2.5 w-2.5 rounded-full bg-gold" aria-hidden />
            <p className="text-xl font-medium">You&rsquo;re on the list.</p>
            <p className="text-[15px] text-[#C4D6C9]">One email when your spot opens, maybe two before launch.</p>
          </div>
        ) : (
          <form onSubmit={submit} className="grid gap-4">
            <div>
              <label htmlFor="wl-name" className="mb-1.5 block text-[13px] text-[#C4D6C9]">Your name</label>
              <input id="wl-name" name="name" className={inputClass} placeholder="Lerato Mokoena" autoComplete="name" />
            </div>
            <div>
              <label htmlFor="wl-email" className="mb-1.5 block text-[13px] text-[#C4D6C9]">Email</label>
              <input id="wl-email" name="email" type="email" required className={inputClass} placeholder="you@gmail.com" autoComplete="email" />
            </div>
            <div>
              <label htmlFor="wl-platform" className="mb-1.5 block text-[13px] text-[#C4D6C9]">Where do you post? <span className="opacity-70">(optional)</span></label>
              <select id="wl-platform" name="platform" className={inputClass + " [&>option]:text-ink"}>
                <option value="">Choose one</option>
                <option>Instagram</option>
                <option>TikTok</option>
                <option>YouTube</option>
                <option>Multiple</option>
              </select>
            </div>
            {error && <p className="text-sm text-[#F3C1AC]">{error}</p>}
            <button disabled={busy} className="mt-1 rounded-xl bg-gold px-6 py-3 font-bold text-green-deep transition hover:brightness-105 disabled:opacity-60">
              {busy ? "One second…" : "Join the waitlist"}
            </button>
            <p className="text-xs text-[#8FA796]">No spam. One email when your spot opens, maybe two before launch.</p>
          </form>
        )}
      </div>
    </section>
  );
}
