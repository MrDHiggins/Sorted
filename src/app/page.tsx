import { MarketingNav } from "@/components/marketing/nav";
import { Hero } from "@/components/marketing/hero";
import { Vignettes, Pillars, Personas, WhyUs, Pricing, Faq } from "@/components/marketing/sections";
import { Waitlist } from "@/components/marketing/waitlist";
import { MarketingFooter } from "@/components/marketing/footer";

/**
 * Landing page — ported from the original Sorted landing HTML.
 * Design annex removed. Copy fixes applied:
 * 1. "Join 200+ SA creators" → "Be first on the waitlist"
 * 2. WhatsApp auto-remind → "Nudge clients over WhatsApp with one tap"
 * 3. USD FAQ → honest "not yet"
 * Plus one verified correction: VAT registration threshold copy updated
 * from R1m to R2.3m (Budget 2026, effective 1 April 2026).
 */
export default function LandingPage() {
  return (
    <>
      <MarketingNav />
      <main>
        <Hero />
        <Vignettes />
        <Pillars />
        <Personas />
        <WhyUs />
        <Pricing />
        <Faq />
        <Waitlist />
      </main>
      <MarketingFooter />
    </>
  );
}
