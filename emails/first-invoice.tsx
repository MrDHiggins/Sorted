import { Text } from "@react-email/components";
import { EmailLayout, Headline, brand, mono } from "./components/layout";

export default function FirstInvoiceEmail({
  invoiceNumber = "INV-0001",
  brandName = "the brand",
  total = "R15,000.00",
}: { invoiceNumber?: string; brandName?: string; total?: string }) {
  return (
    <EmailLayout preview="Your first invoice is out the door.">
      <Headline>First invoice: sent.</Headline>
      <Text style={{ fontSize: 15, lineHeight: 1.6, color: brand.ink }}>
        <span style={mono}>{invoiceNumber}</span> for <span style={mono}>{total}</span> is on its
        way to {brandName}. That officially makes this a business.
      </Text>
      <Text style={{ fontSize: 14, lineHeight: 1.6, color: brand.ink2 }}>
        One tip: when the money lands, open the invoice and hit &ldquo;Mark as paid&rdquo; —
        that&rsquo;s the moment your tax estimate updates, and it&rsquo;s how we keep your
        SARS number honest all year.
      </Text>
    </EmailLayout>
  );
}
