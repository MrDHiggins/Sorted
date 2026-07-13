import { Logo } from "@/components/domain/logo";
import Link from "next/link";

export const metadata = { title: "Terms of Service · sorted." };

export default function TermsPage() {
  return (
    <main className="mx-auto max-w-2xl px-6 py-14">
      <Logo className="text-2xl" />
      <span className="money mt-8 inline-block rounded-full border border-danger px-3 py-1 text-xs uppercase tracking-wider text-danger">
        Placeholder — to be legally reviewed before launch
      </span>
      <h1 className="mt-4 font-[family-name:var(--font-display)] text-3xl font-semibold text-ink">Terms of Service</h1>
      <div className="mt-6 space-y-4 text-[15px] text-ink-2">
        <p><b className="text-ink">The plain-English version</b> (the reviewed legal text will replace this): Sorted is a tool for invoicing, expense tracking, tax estimates and media kits. Estimates are estimates — they are not tax advice, and filing with SARS remains your responsibility. You own your data and can export or delete it at any time. Subscriptions are billed via Paystack and can be cancelled whenever you like; access runs to the end of the paid period.</p>
        <p>Questions before the lawyers get here: <a href="mailto:hello@sorted.co.za" className="text-green underline underline-offset-2">hello@sorted.co.za</a></p>
      </div>
      <p className="mt-10 text-sm"><Link href="/" className="text-green underline underline-offset-2">Back to sorted.co.za</Link></p>
    </main>
  );
}
