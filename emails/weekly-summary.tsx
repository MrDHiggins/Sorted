import { Text, Section, Row, Column } from "@react-email/components";
import { EmailLayout, Headline, brand, mono } from "./components/layout";

export default function WeeklySummaryEmail({
  income = "R22,500",
  expenses = "R1,840",
  taxSetAside = "R4,950",
}: { income?: string; expenses?: string; taxSetAside?: string }) {
  const stat = { ...mono, fontSize: 18, margin: "2px 0 0", color: brand.ink };
  const label = { fontSize: 12, color: brand.ink2, margin: 0 };
  return (
    <EmailLayout preview={`This week: ${income} in, ${expenses} in expenses.`}>
      <Headline>Your week, in numbers.</Headline>
      <Section style={{ backgroundColor: brand.tint, borderRadius: 12, padding: "16px 18px", margin: "8px 0 16px" }}>
        <Row>
          <Column><Text style={label}>Income</Text><Text style={stat}>{income}</Text></Column>
          <Column><Text style={label}>Expenses</Text><Text style={stat}>{expenses}</Text></Column>
          <Column><Text style={label}>Set aside for SARS</Text><Text style={stat}>{taxSetAside}</Text></Column>
        </Row>
      </Section>
      <Text style={{ fontSize: 14, lineHeight: 1.6, color: brand.ink2 }}>
        The set-aside number is the tax impact of this week&rsquo;s paid invoices — move it
        somewhere it can&rsquo;t be spent and future-you stays calm in February.
      </Text>
    </EmailLayout>
  );
}
