import { Text, Section } from "@react-email/components";
import { EmailLayout, Headline, brand, mono } from "./components/layout";

export default function InvoiceOverdueEmail({
  invoiceNumber = "INV-0024",
  brandName = "Nando's",
  contactPerson = "there",
  total = "R12,000.00",
  dueDate = "27 Jun 2026",
}: {
  invoiceNumber?: string; brandName?: string; contactPerson?: string; total?: string; dueDate?: string;
}) {
  const reminder = `Hi ${contactPerson}, hope you're well. Just a friendly nudge on invoice ${invoiceNumber} for ${brandName} — ${total} due ${dueDate}. Let me know if you need me to resend it. Thanks!`;
  return (
    <EmailLayout preview={`${invoiceNumber} (${total}) is overdue — here's a nudge ready to send.`}>
      <Headline>{invoiceNumber} is overdue.</Headline>
      <Text style={{ fontSize: 15, lineHeight: 1.6, color: brand.ink }}>
        {brandName} was due to pay <span style={mono}>{total}</span> by{" "}
        <span style={mono}>{dueDate}</span>. Brands usually just need a nudge — here&rsquo;s one
        ready to paste into WhatsApp:
      </Text>
      <Section style={{ backgroundColor: brand.tint, borderRadius: 12, padding: "14px 16px", margin: "16px 0" }}>
        <Text style={{ fontSize: 14, lineHeight: 1.6, color: brand.ink, margin: 0 }}>{reminder}</Text>
      </Section>
      <Text style={{ fontSize: 14, color: brand.ink2 }}>
        Polite, but persistent. It works more often than you&rsquo;d think.
      </Text>
    </EmailLayout>
  );
}
