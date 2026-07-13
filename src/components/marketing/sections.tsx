import { Eyebrow } from "@/components/domain/eyebrow";
import { Button } from "@/components/ui/button";

export function Vignettes() {
  return (
    <section className="border-y border-line bg-tint px-6 py-20">
      <div className="mx-auto max-w-6xl">
        <Eyebrow className="mb-3">The problem</Eyebrow>
        <h2 className="font-[family-name:var(--font-display)] text-3xl font-semibold text-ink md:text-4xl">
          The content is the easy part.
        </h2>
        <p className="mt-4 max-w-xl text-lg text-ink-2">
          The money side of creating in South Africa is where things quietly go wrong. Three stories we hear every week:
        </p>
        <div className="mt-12 grid gap-6 md:grid-cols-3">
          {[
            {
              h: "You just signed a R15,000 brand deal. Now what?",
              p: "The brand asks for an invoice with your details, banking info and terms. You open Word, copy last month's file, and hope the numbers add up. There's a better way to look like a business.",
            },
            {
              h: "SARS wants provisional tax twice a year. Did you know?",
              p: "If you earn outside a salary, you likely owe provisional tax in August and February. Most creators find out from a penalty letter. You should find out from a friendly reminder, months in advance.",
            },
            {
              h: "Your accountant charges R2,500/month. You still do the admin.",
              p: "An accountant files your return once a year. The other 364 days — invoicing, chasing payments, tracking expenses, watching thresholds — that's been on you. Until now.",
            },
          ].map((v) => (
            <article key={v.h} className="rounded-2xl border border-line bg-card p-7">
              <h3 className="font-[family-name:var(--font-display)] text-xl font-semibold leading-snug text-ink">{v.h}</h3>
              <p className="mt-3 text-[15px] text-ink-2">{v.p}</p>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}

const PILLARS = [
  {
    eyebrow: "Invoicing",
    h: "Invoice like a professional.",
    bullets: [
      ["SARS-compliant invoices in 30 seconds", " — your details, their details, done."],
      ["Paid, unpaid, overdue at a glance", " — no more scrolling your bank app to check."],
      ["Nudge clients over WhatsApp with one tap", " — a ready-made reminder, polite but persistent."],
      ["Every invoice feeds your tax dashboard", " automatically. No double entry, ever."],
    ],
  },
  {
    eyebrow: "Tax co-pilot",
    h: "Know what you'll owe SARS. Before they do.",
    bullets: [
      ["A live income tax estimate", " that updates as brand deals land."],
      ["Provisional tax reminders", " 14 days before the August and February deadlines."],
      ["VAT threshold monitor", " — we tell you before you cross R2.3 million, not after."],
      ["Year-end export", " your accountant will actually thank you for."],
    ],
  },
  {
    eyebrow: "Media kit",
    h: "A media kit that stays current.",
    bullets: [
      ["Auto-generated from your platform stats", " — no more screenshot collages in Canva."],
      ["A rate card with SA benchmark pricing", ", so you stop guessing what to charge."],
      ["One link to share with brands", ", always up to date."],
      ["Updates as your following grows", " — hit 20k and your kit already knows."],
    ],
  },
];

export function Pillars() {
  return (
    <section id="product" className="px-6 py-20">
      <div className="mx-auto max-w-6xl">
        <Eyebrow className="mb-3">How it works</Eyebrow>
        <h2 className="font-[family-name:var(--font-display)] text-3xl font-semibold text-ink md:text-4xl">
          Three things, done properly.
        </h2>
        <p className="mt-4 max-w-xl text-lg text-ink-2">
          Invoicing, tax and your media kit — connected, so every brand deal you close keeps your
          books and your SARS estimate current on its own.
        </p>
        <div className="mt-6 divide-y divide-line">
          {PILLARS.map((p) => (
            <div key={p.h} className="py-12">
              <Eyebrow className="mb-3">{p.eyebrow}</Eyebrow>
              <h3 className="max-w-md font-[family-name:var(--font-display)] text-2xl font-semibold text-ink">{p.h}</h3>
              <ul className="mt-5 grid max-w-2xl gap-3">
                {p.bullets.map(([b, rest]) => (
                  <li key={b} className="relative pl-7 text-[16px] text-ink-2 before:absolute before:left-0 before:top-[9px] before:h-2 before:w-3 before:-rotate-45 before:border-b-2 before:border-l-2 before:border-green">
                    <b className="font-medium text-ink">{b}</b>{rest}
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

export function Personas() {
  const cards = [
    { m: "T", h: "For the rising creator", q: "My first proper brand deal was R8,000 and I had no idea I was supposed to invoice like a business — or that SARS would want a cut. I needed someone to just tell me what to do, in order.", c: "12k followers · side hustle → real income" },
    { m: "S", h: "For the full-time creator", q: "This is my whole income now. I pay an accountant, and I still spend Sunday nights chasing invoices and saving slips. And apparently I'm getting close to the VAT threshold? Nobody told me that.", c: "85k followers · R40k–R80k/month" },
    { m: "Z", h: "For the UGC specialist", q: "Brands don't care about my follower count — they care about my content and my rates. I send more invoices than anyone I know. Each one needs to look like it came from a real company.", c: "Small following · high deal volume" },
  ];
  return (
    <section className="border-y border-line bg-tint px-6 py-20">
      <div className="mx-auto max-w-6xl">
        <Eyebrow className="mb-3">Who it&rsquo;s for</Eyebrow>
        <h2 className="font-[family-name:var(--font-display)] text-3xl font-semibold text-ink md:text-4xl">Built for where you are.</h2>
        <div className="mt-12 grid gap-6 md:grid-cols-3">
          {cards.map((c) => (
            <article key={c.m} className="rounded-2xl border border-line bg-card p-8">
              <span className="font-[family-name:var(--font-display)] text-4xl italic text-gold">{c.m}</span>
              <h3 className="mt-4 font-[family-name:var(--font-display)] text-xl font-semibold text-ink">{c.h}</h3>
              <blockquote className="mt-3 text-[15px] text-ink-2">&ldquo;{c.q}&rdquo;</blockquote>
              <cite className="money mt-4 block text-[13px] not-italic text-ink-2">{c.c}</cite>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}

export function WhyUs() {
  const items = [
    {
      h: "Built by a South African creator",
      p: <>Sorted is built by <a href="https://instagram.com/higgyjiggy_" rel="noopener noreferrer" target="_blank" className="underline underline-offset-2">@higgyjiggy_</a> — an active creator who got tired of Word invoices, surprise tax bills and admin Sundays, and started building the tool he already needed. Every feature exists because it solved a real problem in a real creator business first.</>,
    },
    {
      h: "Priced for creators, not accountants",
      p: <>An accountant runs about <span className="money">R2,500</span> a month and still leaves the day-to-day admin with you. Sorted starts at <span className="money-key">R99/month</span> and does the daily work itself — then hands your accountant a clean year-end pack if you have one.</>,
    },
    {
      h: "SA tax rules, built in",
      p: <>Provisional tax periods. The R2.3 million VAT registration threshold. SARS-compliant invoice requirements. POPIA. These aren&rsquo;t settings you configure — they&rsquo;re how Sorted works out of the box, because it was never built for anywhere else.</>,
    },
  ];
  return (
    <section className="px-6 py-20">
      <div className="mx-auto max-w-6xl">
        <Eyebrow className="mb-3">Why us</Eyebrow>
        <h2 className="font-[family-name:var(--font-display)] text-3xl font-semibold text-ink md:text-4xl">Made here, for this.</h2>
        <div className="mt-12 grid gap-12 md:grid-cols-3">
          {items.map((i) => (
            <div key={i.h}>
              <div className="mb-4 h-[3px] w-9 rounded bg-gold" />
              <h3 className="text-lg font-medium text-ink">{i.h}</h3>
              <p className="mt-3 text-[15px] text-ink-2">{i.p}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

export function Pricing() {
  const tiers = [
    { name: "Free", price: "R0", who: "For trying it out", features: ["2 invoices per month", "Basic expense tracking", "Media kit view"], popular: false },
    { name: "Starter", price: "R99", who: "For rising creators", features: ["Unlimited invoices", "Live tax estimator", "Provisional tax reminders", "Media kit export & share link"], popular: true },
    { name: "Pro", price: "R249", who: "For full-time creators", features: ["Everything in Starter", "VAT threshold monitor", "WhatsApp payment nudges", "Quarterly tax pack"], popular: false },
  ];
  return (
    <section id="pricing" className="px-6 py-20">
      <div className="mx-auto max-w-6xl text-center">
        <Eyebrow className="mb-3">Pricing</Eyebrow>
        <h2 className="mx-auto font-[family-name:var(--font-display)] text-3xl font-semibold text-ink md:text-4xl">
          Less than one Uber to your accountant.
        </h2>
        <p className="mt-4 text-lg text-ink-2">Start free. Upgrade when the brand deals do.</p>
        <div className="mt-12 grid gap-6 text-left md:grid-cols-3">
          {tiers.map((t) => (
            <div key={t.name} className={`relative flex flex-col rounded-2xl border bg-card p-8 ${t.popular ? "border-green shadow-[0_20px_48px_-22px_rgba(28,92,65,0.35)]" : "border-line"}`}>
              {t.popular && (
                <span className="absolute -top-3 left-8 rounded-full bg-green px-3 py-1 text-xs font-medium text-white">Most popular</span>
              )}
              <h3 className="text-lg font-medium text-ink">{t.name}</h3>
              <p className="mt-0.5 text-sm text-ink-2">{t.who}</p>
              <p className="money mt-4 text-4xl text-ink">{t.price}<span className="text-sm text-ink-2">/month</span></p>
              <ul className="mt-6 flex-1 space-y-2.5">
                {t.features.map((f) => (
                  <li key={f} className="relative pl-6 text-[15px] text-ink-2 before:absolute before:left-0 before:top-[8px] before:h-[7px] before:w-[11px] before:-rotate-45 before:border-b-2 before:border-l-2 before:border-green">{f}</li>
                ))}
              </ul>
              <a href="#waitlist" className="mt-7">
                <Button variant={t.popular ? "primary" : "ghost"} className="w-full">Join the waitlist</Button>
              </a>
            </div>
          ))}
        </div>
        <p className="mt-8 text-sm text-ink-2">Pay annually and <b className="font-medium text-brass">save 2 months</b> — coming at launch.</p>
      </div>
    </section>
  );
}

export function Faq() {
  const faqs: [string, string][] = [
    ["Is Sorted a tax advisor?", "No. Sorted does the maths and the reminders — live estimates, deadlines, deductible expense tracking. For advice on your specific situation, you want a registered tax practitioner, and we make their job easy with a one-click export of everything."],
    ["What happens to my data if I cancel?", "You can export everything — invoices, expenses, tax history — as PDF and CSV before you go. We keep your account recoverable for 30 days in case you change your mind, then delete it permanently. Your data is yours; it's never sold or shared."],
    ["Do you support USD brand deals?", "Not yet. Multi-currency invoicing is on the roadmap for after launch — ZAR only for now, so your tax estimate stays exact."],
    ["Can I export everything for my accountant?", "One click gives you a year-end pack: income summary, all invoices, categorised expenses, and your provisional tax payment history. It's formatted the way accountants expect, so you're not paying them to decode a shoebox of slips."],
    ["Is this secure?", "Yes. Your data is encrypted in transit and at rest, and we're built to comply with POPIA from day one. We collect only what the product needs, you can see exactly what we hold, and you can delete it at any time. We will never sell your data."],
    ["When are you launching mobile?", "Sorted works properly in your phone's browser from day one — most of our early users run their whole business that way. Native iOS and Android apps are planned after launch, once the core product has earned them."],
  ];
  return (
    <section className="px-6 pb-20">
      <div className="mx-auto max-w-3xl">
        <div className="text-center">
          <Eyebrow className="mb-3">Questions</Eyebrow>
          <h2 className="font-[family-name:var(--font-display)] text-3xl font-semibold text-ink md:text-4xl">
            Fair questions, straight answers.
          </h2>
        </div>
        <div className="mt-10">
          {faqs.map(([q, a]) => (
            <details key={q} className="group border-b border-line">
              <summary className="flex cursor-pointer list-none items-center justify-between gap-5 py-5 text-[17px] font-medium text-ink [&::-webkit-details-marker]:hidden">
                {q}
                <span className="money shrink-0 text-xl text-brass transition-transform group-open:rotate-45">+</span>
              </summary>
              <p className="max-w-xl pb-6 text-[15px] text-ink-2">{a}</p>
            </details>
          ))}
        </div>
      </div>
    </section>
  );
}
