-- SARS 2026/2027 tax year (1 March 2026 - 28 February 2027).
-- Verified against sars.gov.za Budget 2026 FAQ and the Treasury Budget 2026
-- Tax Guide (Budget Speech 25 Feb 2026): brackets and rebates adjusted 3.4%
-- for inflation. Base amounts derived from the bracket table.
--
-- VERIFIED NOTE: VAT rate remains 15%. The COMPULSORY VAT REGISTRATION
-- THRESHOLD increased from R1,000,000 to R2,300,000 effective 1 April 2026
-- (Budget 2026). The original brief said R1m - that figure is stale.
-- Seeded as 2,300,000; landing page copy is updated to match.

insert into tax_rules (
  rule_set_name, tax_year, brackets,
  primary_rebate, secondary_rebate, tertiary_rebate,
  vat_threshold, vat_rate, effective_from, effective_to
) values (
  'sars-2026-v1',
  '2026/2027',
  '[
    {"threshold": 0,       "rate": 0.18, "base": 0},
    {"threshold": 245100,  "rate": 0.26, "base": 44118},
    {"threshold": 383100,  "rate": 0.31, "base": 79998},
    {"threshold": 530200,  "rate": 0.36, "base": 125599},
    {"threshold": 695800,  "rate": 0.39, "base": 185215},
    {"threshold": 887000,  "rate": 0.41, "base": 259783},
    {"threshold": 1878600, "rate": 0.45, "base": 666339}
  ]'::jsonb,
  17820.00,
  9765.00,
  3249.00,
  2300000.00,
  0.1500,
  '2026-03-01',
  '2027-02-28'
)
on conflict (rule_set_name) do nothing;
