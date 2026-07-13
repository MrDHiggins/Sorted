/**
 * Invoice PDF + accountant year-end pack via @react-pdf/renderer.
 * Editorial, not beige-business-template: Fraunces headline, DM Sans body,
 * DM Mono for every amount, Veld & Brass palette, generous margins.
 *
 * Fonts are registered from Google Fonts static TTFs (react-pdf can't use
 * variable fonts). Pin these URLs or self-host in /public/fonts for prod.
 */
import React from "react";
import {
  Document, Page, Text, View, StyleSheet, Font, renderToBuffer,
} from "@react-pdf/renderer";
import type { Invoice, Profile, Expense } from "@/lib/db.types";
import type { TaxSnapshot } from "@/lib/sa-tax";

Font.register({
  family: "Fraunces",
  src: "https://cdn.jsdelivr.net/fontsource/fonts/fraunces@latest/latin-600-normal.ttf",
  fontWeight: 600,
});
Font.register({
  family: "DMSans",
  fonts: [
    { src: "https://cdn.jsdelivr.net/fontsource/fonts/dm-sans@latest/latin-400-normal.ttf", fontWeight: 400 },
    { src: "https://cdn.jsdelivr.net/fontsource/fonts/dm-sans@latest/latin-500-normal.ttf", fontWeight: 500 },
  ],
});
Font.register({
  family: "DMMono",
  src: "https://cdn.jsdelivr.net/fontsource/fonts/dm-mono@latest/latin-400-normal.ttf",
});

const C = {
  paper: "#FBFAF5", tint: "#EDF1E8", ink: "#17251D", ink2: "#55624F",
  green: "#1C5C41", greenDeep: "#10382A", brass: "#8F6E23", gold: "#CBA24E", line: "#E2E0D2",
};

const s = StyleSheet.create({
  page: { backgroundColor: C.paper, color: C.ink, fontFamily: "DMSans", fontSize: 10, padding: 48 },
  display: { fontFamily: "Fraunces", fontWeight: 600 },
  mono: { fontFamily: "DMMono" },
  muted: { color: C.ink2 },
  row: { flexDirection: "row", justifyContent: "space-between" },
  hr: { borderBottomWidth: 1, borderBottomColor: C.line, marginVertical: 10 },
  keyAmount: { fontFamily: "DMMono", borderBottomWidth: 2, borderBottomColor: C.gold, paddingBottom: 1 },
});

const rand = (n: number) =>
  "R" + n.toLocaleString("en-ZA", { minimumFractionDigits: 2, maximumFractionDigits: 2 }).replace(/\s/g, ",");
const date = (d: string) =>
  new Date(d + "T12:00:00").toLocaleDateString("en-ZA", { day: "numeric", month: "short", year: "numeric" });

function Wordmark() {
  return (
    <Text style={[s.display, { fontSize: 14 }]}>
      sorted<Text style={{ color: C.gold }}>.</Text>
    </Text>
  );
}

function InvoiceDoc({ invoice, profile }: { invoice: Invoice; profile: Profile }) {
  const brand = invoice.brands!;
  const lines = (invoice.invoice_line_items ?? []).sort((a, b) => a.position - b.position);
  const banking = profile.banking_details;
  const title = profile.is_vat_registered ? "Tax invoice" : "Invoice";

  return (
    <Document title={`${invoice.invoice_number} — ${brand.name}`}>
      <Page size="A4" style={s.page}>
        {/* Header */}
        <View style={[s.row, { marginBottom: 28 }]}>
          <View>
            <Text style={[s.mono, s.muted, { fontSize: 9 }]}>
              {invoice.invoice_number} · {date(invoice.issue_date)}
            </Text>
            <Text style={[s.display, { fontSize: 26, marginTop: 4 }]}>{title}</Text>
          </View>
          <Wordmark />
        </View>

        {/* Parties */}
        <View style={[s.row, { marginBottom: 6 }]}>
          <View style={{ maxWidth: "48%" }}>
            <Text style={[s.muted, { fontSize: 8, textTransform: "uppercase", letterSpacing: 1 }]}>From</Text>
            <Text style={{ fontWeight: 500, marginTop: 3 }}>{profile.creator_name}</Text>
            {profile.contact_email ? <Text style={s.muted}>{profile.contact_email}</Text> : null}
            {profile.sa_tax_number ? <Text style={[s.mono, s.muted, { fontSize: 9 }]}>Tax no: {profile.sa_tax_number}</Text> : null}
            {profile.is_vat_registered && profile.vat_number ? (
              <Text style={[s.mono, s.muted, { fontSize: 9 }]}>VAT no: {profile.vat_number}</Text>
            ) : null}
          </View>
          <View style={{ maxWidth: "48%", textAlign: "right" }}>
            <Text style={[s.muted, { fontSize: 8, textTransform: "uppercase", letterSpacing: 1 }]}>To</Text>
            <Text style={{ fontWeight: 500, marginTop: 3 }}>{brand.name}</Text>
            {brand.contact_person ? <Text style={s.muted}>{brand.contact_person}</Text> : null}
            {brand.email ? <Text style={s.muted}>{brand.email}</Text> : null}
            {brand.vat_number ? <Text style={[s.mono, s.muted, { fontSize: 9 }]}>VAT no: {brand.vat_number}</Text> : null}
            <Text style={[s.mono, { fontSize: 9, marginTop: 3 }]}>Due: {date(invoice.due_date)}</Text>
          </View>
        </View>

        <View style={s.hr} />

        {/* Line items */}
        {lines.map((l) => (
          <View key={l.id} style={[s.row, { paddingVertical: 5 }]}>
            <Text style={{ maxWidth: "70%" }}>
              {l.description}
              {l.quantity > 1 ? <Text style={[s.mono, s.muted, { fontSize: 9 }]}>  ×{l.quantity}</Text> : null}
              {l.usage_rights_period ? <Text style={[s.muted, { fontSize: 9 }]}>  · {l.usage_rights_period}</Text> : null}
            </Text>
            <Text style={s.mono}>{rand(l.quantity * Number(l.unit_price))}</Text>
          </View>
        ))}

        <View style={s.hr} />
        <View style={s.row}>
          <Text style={s.muted}>Subtotal</Text>
          <Text style={s.mono}>{rand(Number(invoice.subtotal))}</Text>
        </View>
        {profile.is_vat_registered ? (
          <View style={[s.row, { marginTop: 4 }]}>
            <Text style={s.muted}>VAT (15%)</Text>
            <Text style={s.mono}>{rand(Number(invoice.vat_amount))}</Text>
          </View>
        ) : null}

        {/* Total — the money moment */}
        <View style={[s.row, {
          marginTop: 14, backgroundColor: C.greenDeep, borderRadius: 8,
          paddingVertical: 12, paddingHorizontal: 16,
        }]}>
          <Text style={{ color: "#FFFFFF", fontWeight: 500, fontSize: 12 }}>Total due</Text>
          <Text style={[s.mono, { color: C.gold, fontSize: 14 }]}>{rand(Number(invoice.total))}</Text>
        </View>

        {!profile.is_vat_registered ? (
          <Text style={[s.muted, { fontSize: 8, marginTop: 8 }]}>Not VAT registered — no VAT charged.</Text>
        ) : null}
        {invoice.notes ? <Text style={[s.muted, { marginTop: 10 }]}>{invoice.notes}</Text> : null}

        {/* Banking details */}
        {banking?.account_number ? (
          <View style={{ marginTop: 20, backgroundColor: C.tint, borderRadius: 8, padding: 12 }}>
            <Text style={[s.muted, { fontSize: 8, textTransform: "uppercase", letterSpacing: 1, marginBottom: 4 }]}>Payment details</Text>
            <Text style={[s.mono, { fontSize: 9 }]}>
              {banking.bank} · {banking.account_holder} · Acc {banking.account_number} · Branch {banking.branch_code}
            </Text>
          </View>
        ) : null}

        <Text style={[s.mono, s.muted, { fontSize: 7, textAlign: "center", position: "absolute", bottom: 28, left: 0, right: 0 }]}>
          Sent via sorted.
        </Text>
      </Page>
    </Document>
  );
}

export async function renderInvoicePdf(invoice: Invoice, profile: Profile): Promise<Buffer> {
  return renderToBuffer(<InvoiceDoc invoice={invoice} profile={profile} />);
}

const CATEGORY_LABELS: Record<string, string> = {
  equipment: "Equipment", software: "Software", data_and_phone: "Data and phone",
  home_studio: "Home studio", shoot_travel: "Shoot travel", wardrobe: "Wardrobe", other: "Other",
};

function AccountantPackDoc({
  profile, invoices, expenses, calculation, taxYear,
}: {
  profile: Profile;
  invoices: Invoice[];
  expenses: Expense[];
  calculation: TaxSnapshot | null;
  taxYear: string;
}) {
  const paid = invoices.filter((i) => i.status === "paid");
  const grossIncome = paid.reduce((sum, i) => sum + Number(i.total), 0);
  const byCategory = new Map<string, number>();
  for (const e of expenses) {
    byCategory.set(e.category, (byCategory.get(e.category) ?? 0) + Number(e.amount) * (e.deductible_pct / 100));
  }

  return (
    <Document title={`Accountant pack ${taxYear} — ${profile.creator_name}`}>
      <Page size="A4" style={s.page}>
        <View style={[s.row, { marginBottom: 24 }]}>
          <View>
            <Text style={[s.mono, s.muted, { fontSize: 9 }]}>Tax year {taxYear}</Text>
            <Text style={[s.display, { fontSize: 24, marginTop: 4 }]}>Year-end pack</Text>
            <Text style={{ marginTop: 4 }}>{profile.creator_name}
              {profile.sa_tax_number ? <Text style={[s.mono, s.muted]}>  · Tax no {profile.sa_tax_number}</Text> : null}
            </Text>
          </View>
          <Wordmark />
        </View>

        {/* Income summary */}
        <Text style={[s.muted, { fontSize: 8, textTransform: "uppercase", letterSpacing: 1, marginBottom: 6 }]}>Income summary</Text>
        <View style={s.row}><Text>Gross income (paid invoices)</Text><Text style={s.keyAmount}>{rand(grossIncome)}</Text></View>
        {calculation ? (
          <>
            <View style={[s.row, { marginTop: 4 }]}><Text>Deductible expenses</Text><Text style={s.mono}>{rand(calculation.deductible_expenses)}</Text></View>
            <View style={[s.row, { marginTop: 4 }]}><Text>Taxable income</Text><Text style={s.mono}>{rand(calculation.taxable_income)}</Text></View>
            <View style={[s.row, { marginTop: 4 }]}><Text>Estimated annual tax (rules {calculation.rules_version})</Text><Text style={s.mono}>{rand(calculation.estimated_annual_tax)}</Text></View>
          </>
        ) : null}

        <View style={s.hr} />

        {/* Invoices */}
        <Text style={[s.muted, { fontSize: 8, textTransform: "uppercase", letterSpacing: 1, marginBottom: 6 }]}>Invoices ({invoices.length})</Text>
        {invoices.map((i) => (
          <View key={i.id} style={[s.row, { paddingVertical: 3 }]}>
            <Text style={{ maxWidth: "68%" }}>
              <Text style={s.mono}>{i.invoice_number}</Text>  {(i.brands as { name?: string })?.name}
              <Text style={[s.muted, { fontSize: 8 }]}>  · {date(i.issue_date)} · {i.status}</Text>
            </Text>
            <Text style={s.mono}>{rand(Number(i.total))}</Text>
          </View>
        ))}

        <View style={s.hr} />

        {/* Expenses by category */}
        <Text style={[s.muted, { fontSize: 8, textTransform: "uppercase", letterSpacing: 1, marginBottom: 6 }]}>Deductible expenses by category</Text>
        {[...byCategory.entries()].map(([cat, total]) => (
          <View key={cat} style={[s.row, { paddingVertical: 3 }]}>
            <Text>{CATEGORY_LABELS[cat] ?? cat}</Text>
            <Text style={s.mono}>{rand(total)}</Text>
          </View>
        ))}

        {calculation ? (
          <>
            <View style={s.hr} />
            <Text style={[s.muted, { fontSize: 8, textTransform: "uppercase", letterSpacing: 1, marginBottom: 6 }]}>Provisional tax</Text>
            <View style={s.row}><Text>First period (August)</Text><Text style={s.mono}>{rand(calculation.estimated_provisional_payment_aug)}</Text></View>
            <View style={[s.row, { marginTop: 4 }]}><Text>Second period (February)</Text><Text style={s.mono}>{rand(calculation.estimated_provisional_payment_feb)}</Text></View>
          </>
        ) : null}

        <Text style={[s.muted, { fontSize: 7, marginTop: 24 }]}>
          Estimates based on SARS tables for {taxYear}. Not tax advice — prepared for review by a registered tax practitioner.
        </Text>
        <Text style={[s.mono, s.muted, { fontSize: 7, textAlign: "center", position: "absolute", bottom: 28, left: 0, right: 0 }]}>
          Sent via sorted.
        </Text>
      </Page>
    </Document>
  );
}

export async function renderAccountantPack(args: {
  profile: Profile;
  invoices: Invoice[];
  expenses: Expense[];
  calculation: TaxSnapshot | null;
  taxYear: string;
}): Promise<Buffer> {
  return renderToBuffer(<AccountantPackDoc {...args} />);
}
