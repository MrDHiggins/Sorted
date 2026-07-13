/**
 * Shared SA tax helpers (types + pure functions).
 * The authoritative calculation runs server-side in the
 * `calculate-tax` Supabase Edge Function — never on the client.
 * These pure functions are shared so the "How is this calculated?"
 * breakdown can render the same steps the server ran.
 */

export type TaxBracket = { threshold: number; rate: number; base: number };

export type TaxRules = {
  rule_set_name: string;
  tax_year: string;
  brackets: TaxBracket[];
  primary_rebate: number;
  vat_threshold: number;
  vat_rate: number;
};

export type TaxSnapshot = {
  calculation_date: string;
  tax_year: string;
  rules_version: string;
  gross_income: number;
  deductible_expenses: number;
  taxable_income: number;
  estimated_annual_tax: number;
  estimated_provisional_payment_aug: number;
  estimated_provisional_payment_feb: number;
  rolling_12m_turnover: number;
};

/** SA tax year runs 1 March – 28/29 February. "2026/2027" ends 28 Feb 2027. */
export function currentTaxYear(now = new Date()): string {
  const y = now.getFullYear();
  const m = now.getMonth(); // 0 = Jan
  return m >= 2 ? `${y}/${y + 1}` : `${y - 1}/${y}`;
}

export function taxYearBounds(taxYear: string): { start: string; end: string } {
  const [startYear, endYear] = taxYear.split("/").map(Number);
  return { start: `${startYear}-03-01`, end: `${endYear}-02-${isLeap(endYear) ? 29 : 28}` };
}

function isLeap(y: number): boolean {
  return (y % 4 === 0 && y % 100 !== 0) || y % 400 === 0;
}

export function provisionalDeadlines(taxYear: string): { first: string; second: string } {
  const [startYear, endYear] = taxYear.split("/").map(Number);
  return {
    first: `${startYear}-08-31`,
    second: `${endYear}-02-${isLeap(endYear) ? 29 : 28}`,
  };
}

/** Progressive brackets → gross tax before rebates. */
export function grossTax(taxableIncome: number, brackets: TaxBracket[]): number {
  if (taxableIncome <= 0) return 0;
  const sorted = [...brackets].sort((a, b) => a.threshold - b.threshold);
  let applicable = sorted[0];
  for (const b of sorted) {
    if (taxableIncome > b.threshold) applicable = b;
  }
  return applicable.base + applicable.rate * (taxableIncome - applicable.threshold);
}

export function estimatedAnnualTax(taxableIncome: number, rules: TaxRules): number {
  return Math.max(0, grossTax(taxableIncome, rules.brackets) - rules.primary_rebate);
}
