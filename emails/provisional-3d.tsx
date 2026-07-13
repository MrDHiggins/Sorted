import { Text } from "@react-email/components";
import { EmailLayout, Headline, brand, mono } from "./components/layout";

export default function Provisional3dEmail({
  amount = "R14,100",
  deadline = "31 Aug 2026",
}: { amount?: string; deadline?: string }) {
  return (
    <EmailLayout preview={`Three days: provisional tax of about ${amount} due ${deadline}.`}>
      <Headline>Three days to the deadline.</Headline>
      <Text style={{ fontSize: 15, lineHeight: 1.6, color: brand.ink }}>
        Your provisional tax payment of about{" "}
        <span style={{ ...mono, borderBottom: `2px solid ${brand.gold}` }}>{amount}</span> is due{" "}
        <span style={mono}>{deadline}</span>. SARS penalties for missing it are real money — a few
        minutes on eFiling now beats a penalty letter later.
      </Text>
    </EmailLayout>
  );
}
