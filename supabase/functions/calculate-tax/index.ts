// Supabase Edge Function (Deno): the ONLY place tax is calculated.
// Invoked by: database webhook on tax_recalc_queue inserts, or on demand
// from the Tax page ("Refresh") with the user's JWT.
//
// Every calculation is inserted into tax_calculations (append-only) with
// rules_version, and cached on users_profile.latest_tax_snapshot.

import { createClient } from "jsr:@supabase/supabase-js@2";

type Bracket = { threshold: number; rate: number; base: number };

function currentTaxYear(now = new Date()): string {
  const y = now.getFullYear();
  return now.getMonth() >= 2 ? `${y}/${y + 1}` : `${y - 1}/${y}`;
}

function taxYearBounds(taxYear: string) {
  const [s, e] = taxYear.split("/").map(Number);
  const leap = (e % 4 === 0 && e % 100 !== 0) || e % 400 === 0;
  return { start: `${s}-03-01`, end: `${e}-02-${leap ? 29 : 28}` };
}

function grossTax(taxable: number, brackets: Bracket[]): number {
  if (taxable <= 0) return 0;
  const sorted = [...brackets].sort((a, b) => a.threshold - b.threshold);
  let b = sorted[0];
  for (const x of sorted) if (taxable > x.threshold) b = x;
  return b.base + b.rate * (taxable - b.threshold);
}

function round2(n: number): number {
  return Math.round(n * 100) / 100;
}

Deno.serve(async (req) => {
  try {
    const supabase = createClient(
      Deno.env.get("SUPABASE_URL")!,
      Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!,
    );

    // Accept either a webhook payload ({ record: { user_id } }) or a direct
    // call — the direct call must carry a valid user JWT; we never trust a
    // client-sent user_id.
    const body = await req.json().catch(() => ({}));
    let userId: string | null = body?.record?.user_id ?? null;

    const authHeader = req.headers.get("Authorization");
    if (!userId && authHeader) {
      const anon = createClient(
        Deno.env.get("SUPABASE_URL")!,
        Deno.env.get("SUPABASE_ANON_KEY")!,
        { global: { headers: { Authorization: authHeader } } },
      );
      const { data } = await anon.auth.getUser();
      if (data.user) userId = data.user.id;
    }

    if (!userId) return new Response("unauthorised", { status: 401 });

    const taxYear: string = body?.tax_year ?? currentTaxYear();
    const { start, end } = taxYearBounds(taxYear);
    const today = new Date().toISOString().slice(0, 10);

    // 1-2. Gross income = sum of PAID invoice totals in the tax year.
    const { data: paidInvoices, error: invErr } = await supabase
      .from("invoices")
      .select("total")
      .eq("user_id", userId)
      .eq("status", "paid")
      .gte("issue_date", start)
      .lte("issue_date", end);
    if (invErr) throw invErr;
    const grossIncome = (paidInvoices ?? []).reduce((s, i) => s + Number(i.total), 0);

    // 3-4. Deductible expenses = amount x deductible_pct / 100.
    const { data: expenses, error: expErr } = await supabase
      .from("expenses")
      .select("amount, deductible_pct")
      .eq("user_id", userId)
      .gte("expense_date", start)
      .lte("expense_date", end);
    if (expErr) throw expErr;
    const deductible = (expenses ?? []).reduce(
      (s, e) => s + Number(e.amount) * (Number(e.deductible_pct) / 100),
      0,
    );

    // 5. Taxable income.
    const taxableIncome = Math.max(0, grossIncome - deductible);

    // 6. Active tax rules for the year.
    const { data: rules, error: rulesErr } = await supabase
      .from("tax_rules")
      .select("*")
      .eq("tax_year", taxYear)
      .lte("effective_from", today)
      .order("effective_from", { ascending: false })
      .limit(1)
      .single();
    if (rulesErr || !rules) throw rulesErr ?? new Error(`No tax_rules for ${taxYear}`);

    // 7-9. Progressive brackets, minus primary rebate, floored at zero.
    const gross = grossTax(taxableIncome, rules.brackets as Bracket[]);
    const estimatedAnnualTax = Math.max(0, gross - Number(rules.primary_rebate));

    // 10. Provisional split. First period (Aug): 50% of the estimate,
    // annualised from YTD so a mid-year signup isn't over-charged.
    const yearStart = new Date(start + "T00:00:00Z").getTime();
    const yearEnd = new Date(end + "T00:00:00Z").getTime();
    const now = Math.min(Date.now(), yearEnd);
    const elapsed = Math.max(1 / 365, (now - yearStart) / (yearEnd - yearStart));
    const annualisedTaxable = Math.max(0, (grossIncome - deductible) / elapsed);
    const annualisedTax = Math.max(
      0,
      grossTax(annualisedTaxable, rules.brackets as Bracket[]) - Number(rules.primary_rebate),
    );
    const provAug = round2(annualisedTax * 0.5);
    const provFeb = Math.max(0, round2(annualisedTax - provAug));

    // 11. Rolling 12-month turnover (paid invoices, any tax year) for the VAT monitor.
    const twelveMonthsAgo = new Date(Date.now() - 365 * 86_400_000).toISOString().slice(0, 10);
    const { data: rolling } = await supabase
      .from("invoices")
      .select("total")
      .eq("user_id", userId)
      .eq("status", "paid")
      .gte("issue_date", twelveMonthsAgo);
    const rolling12m = (rolling ?? []).reduce((s, i) => s + Number(i.total), 0);

    // 12. Append-only insert with full snapshot for auditability.
    const snapshot = {
      calculation_date: today,
      tax_year: taxYear,
      rules_version: rules.rule_set_name,
      gross_income: round2(grossIncome),
      deductible_expenses: round2(deductible),
      taxable_income: round2(taxableIncome),
      estimated_annual_tax: round2(estimatedAnnualTax),
      estimated_provisional_payment_aug: provAug,
      estimated_provisional_payment_feb: provFeb,
      rolling_12m_turnover: round2(rolling12m),
    };

    const { error: insErr } = await supabase.from("tax_calculations").insert({
      user_id: userId,
      ...snapshot,
      inputs: {
        paid_invoice_count: paidInvoices?.length ?? 0,
        expense_count: expenses?.length ?? 0,
        annualised_taxable_income: round2(annualisedTaxable),
        elapsed_fraction: round2(elapsed),
        vat_threshold: Number(rules.vat_threshold),
        vat_rate: Number(rules.vat_rate),
      },
    });
    if (insErr) throw insErr;

    // 13. Cache for fast dashboard reads.
    await supabase
      .from("users_profile")
      .update({ latest_tax_snapshot: snapshot })
      .eq("id", userId);

    return Response.json({ ok: true, snapshot });
  } catch (err) {
    console.error("calculate-tax failed", err);
    return new Response("calculation failed", { status: 500 });
  }
});
