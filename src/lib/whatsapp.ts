import { formatRand, formatDate } from "@/lib/format";

/** MVP: copy-to-clipboard reminder text. Real WhatsApp API is v1.1. */
export function whatsappReminderText(params: {
  contactPerson: string | null;
  brandName: string;
  invoiceNumber: string;
  total: number;
  dueDate: string;
}): string {
  const { contactPerson, brandName, invoiceNumber, total, dueDate } = params;
  const name = contactPerson?.trim() || "there";
  return `Hi ${name}, hope you're well. Just a friendly nudge on invoice ${invoiceNumber} for ${brandName} — ${formatRand(total, { cents: true })} due ${formatDate(dueDate)}. Let me know if you need me to resend it. Thanks!`;
}
