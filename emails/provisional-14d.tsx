import { Text } from "@react-email/components";
import { EmailLayout, Headline, brand, mono } from "./components/layout";

export default function Provisional14dEmail({
  amount = "R14,100",
  deadline = "31 Aug 2026",
}: { amount?: string; deadline?: string }) {
  return (
    <EmailLayout preview={`Provisional tax of about ${amount} is due ${deadline}.`}>
      <Headline>Provisional tax — 14 days out.</Headline>
      <Text style={{ fontSize: 15, lineHeight: 1.6, color: brand.ink }}>
        Based on today&rsquo;s numbers, your provisional payment is roughly{" "}
        <span style={{ ...mono, borderBottom: `2px solid ${brand.gold}` }}>{amount}</span>, due{" "}
        <span style={mono}>{deadline}</span>. If that money is set aside already, you&rsquo;re done
        reading. If not, two weeks is enough time to get there without pain.
      </Text>
      <Text style={{ fontSize: 14, lineHeight: 1.6, color: brand.ink2 }}>
        File and pay on SARS eFiling. Your Sorted tax page has the exact numbers and the
        year-to-date breakdown your tax practitioner might ask for.
      </Text>
    </EmailLayout>
  );
}
