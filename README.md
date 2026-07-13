# sorted.

**Send the invoice. We'll handle the tax.**

The back office for South African content creators: SARS-compliant invoicing in ZAR, a live
tax estimate that updates as brand deals get paid, deductible expense tracking, and a
shareable media kit. Built on Next.js 15 + Supabase.

---

## Stack

| Layer | Choice |
|---|---|
| Framework | Next.js 15 (App Router, RSC, TypeScript strict) |
| Styling | Tailwind CSS v4 (`@theme` in `globals.css` — `bg-paper`, `text-ink`, `bg-green`, `text-brass`, `border-line` etc.), hand-rolled shadcn-style primitives in `components/ui` |
| Backend | Supabase — Postgres, Auth (email/password + Google), Storage, RLS, Edge Functions (Deno) |
| Forms | native forms + server actions, `zod` validation everywhere; `zustand` only for the invoice-in-progress draft |
| PDF | `@react-pdf/renderer` (invoice PDF + accountant year-end pack) |
| Email | Resend + React Email (`npm run email:dev` for local preview) |
| Billing | Paystack (test mode; checkout → webhook → tier upgrade, annual option) |
| Analytics | Plausible (script tag, no cookies) |
| Errors | Sentry (`@sentry/nextjs` — add DSN + `withSentryConfig` when going live) |

## Setup

```bash
# 1. Install
npm install

# 2. Environment
cp .env.example .env.local     # fill in Supabase, Resend, Paystack keys

# 3. Database — run migrations against your Supabase project
supabase link --project-ref YOUR_PROJECT
supabase db push               # applies supabase/migrations/*.sql (idempotent)

# 4. Edge function — the ONLY place tax is calculated
supabase functions deploy calculate-tax

# 5. Database webhook (Supabase dashboard → Database → Webhooks):
#    ON INSERT into public.tax_recalc_queue → HTTP POST → calculate-tax function.
#    Triggers on the invoices/expenses tables queue rows automatically.

# 6. Auth: enable Email and Google providers in Supabase Auth settings.
#    Redirect URL: {APP_URL}/auth/callback

# 7. Run
npm run dev
```

Deploy to Vercel: import the repo, add the env vars, done. `vercel.json` schedules the
daily reminder cron (`/api/cron/reminders`, 06:00 SAST) — set `CRON_SECRET`.

## Architecture

```
src/
  app/
    page.tsx              landing page (ported, annex removed, copy fixes applied)
    login|signup|forgot-password, auth/callback
    onboarding/           3 steps, skippable, <90s
    (app)/                authenticated shell (sidebar / mobile bottom-nav)
      dashboard, invoices(/new,/[id]), expenses, brands, tax, media-kit, settings
    kit/[handle]/         public media kit (anon read via security-definer RPC)
    api/
      waitlist            anon insert + Resend confirmation
      paystack/           checkout init + HMAC-verified webhook → tier
      export              CSV / JSON / invoice PDF / accountant pack / account deletion
      cron/reminders      provisional T-14 & T-3 emails, overdue nudges
  components/
    ui/                   button, input, dialog, toast… themed to Veld & Brass
    domain/               MoneyAmount, StatusPill, TaxCard, VatMonitor, InvoiceWizard…
  lib/
    sa-tax.ts             shared pure tax helpers (display only — see below)
    actions/              server actions (all money computed server-side)
    pdf.tsx               react-pdf invoice + accountant pack
supabase/
  migrations/             0001 schema+RLS+triggers, 0002 tax rules seed
  functions/calculate-tax the single source of tax truth (Deno)
emails/                   7 React Email templates + shared brand layout
```

### Tax calculation — server-side, versioned, auditable

- **Never on the client.** The `calculate-tax` edge function is the only writer of
  `tax_calculations` (append-only) and of the `latest_tax_snapshot` cache on the profile.
- Triggered by DB triggers (invoice paid-status change, any expense change) via
  `tax_recalc_queue` → database webhook, or on demand from the Tax page with the user's JWT.
- Every row records `rules_version`. When SARS updates tables, insert a new `tax_rules`
  row — old calculations stay reproducible.
- Provisional split annualises YTD income so a mid-year signup isn't over-estimated.
- `lib/sa-tax.ts` duplicates the pure bracket maths **for display only** (the
  "How is this calculated?" breakdown renders the same steps the server ran).

### Verified SARS data (seeded in `0002_seed_tax_rules.sql`)

Checked against sars.gov.za / Treasury Budget 2026 documents on 11 Jul 2026:

- **2026/27 brackets** — adjusted 3.4% for inflation in Budget 2026 (first bracket to
  R245,100 at 18%; top bracket 45% above R1,878,600). Primary rebate **R17,820**.
- **VAT rate: 15%** (unchanged — the 2025 increase was reversed).
- ⚠️ **VAT compulsory registration threshold: R2,300,000 from 1 April 2026** (raised from
  R1,000,000 in Budget 2026). The original product brief said R1m — that figure is stale.
  The seed, the VAT monitor, and the landing page copy all use **R2.3m**. If any old
  landing page copy still says "R1 million", update it.

Re-verify all of the above before public launch; when figures change, add a new
`tax_rules` row (new `rules_version`), never edit the old one.

## Brand system (non-negotiables encoded in code)

- **Money is mono** — every amount routes through `<MoneyAmount>` (DM Mono, tabular
  figures); `emphasis` adds the 2px brass underline for key amounts only.
- **Brass means money** — gold appears only on financial moments: key amounts, the paid
  pill's dot, money-field focus, the logo's full stop.
- **Green is the room, paper is the light** — deep green blocks for the tax hero and
  waitlist; warm paper + sage for everything else. No greys anywhere.
- **Copy states, never sells** — and every empty state offers a next action.
- **One serif moment per screen** — Fraunces carries the page's hero element only.

## Known gaps / launch checklist

- [ ] Terms & Privacy are marked placeholders — legal review before launch.
- [ ] PDF fonts load from jsDelivr; self-host static TTFs in `/public/fonts` for prod.
- [ ] Notification toggles persist optimistically only — add a `notification_prefs` jsonb
      column when the weekly-summary cron ships.
- [ ] Account hard-deletion after the 30-day window needs a scheduled job (Supabase cron:
      delete banned users older than 30 days).
- [ ] Configure Paystack plans (env vars) and switch webhooks to live keys.
- [ ] Add Sentry DSN and wrap `next.config.ts` with `withSentryConfig`.
- [ ] Run `npm run db:types` after linking Supabase to replace the hand-written `db.types.ts`.

## What was deliberately not built (per brief)

Rate card editing, WhatsApp API (clipboard only), receipt OCR, recurring invoices,
multi-currency, Instagram sync, referrals, agency accounts, payments-in-flow, double-entry
accounting.
