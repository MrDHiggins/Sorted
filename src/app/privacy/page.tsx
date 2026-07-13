import { Logo } from "@/components/domain/logo";
import Link from "next/link";

export const metadata = { title: "Privacy Policy · sorted." };

export default function PrivacyPage() {
  return (
    <main className="mx-auto max-w-2xl px-6 py-14">
      <Logo className="text-2xl" />
      <span className="money mt-8 inline-block rounded-full border border-danger px-3 py-1 text-xs uppercase tracking-wider text-danger">
        Placeholder — to be legally reviewed before launch
      </span>
      <h1 className="mt-4 font-[family-name:var(--font-display)] text-3xl font-semibold text-ink">Privacy Policy</h1>
      <div className="mt-6 space-y-4 text-[15px] text-ink-2">
        <p><b className="text-ink">The plain-English version</b> (the reviewed POPIA policy will replace this): We collect only what the product needs — your account details, the invoices and expenses you enter, and follower counts you choose to add. Your data is encrypted in transit and at rest. We never sell it or share it with advertisers. You can export everything as CSV or JSON, and delete your account with a 30-day recovery window, after which deletion is permanent. Analytics run on Plausible, which uses no cookies and collects no personal data.</p>
        <p>Information Officer contact (POPIA): <a href="mailto:hello@sorted.co.za" className="text-green underline underline-offset-2">hello@sorted.co.za</a></p>
      </div>
      <p className="mt-10 text-sm"><Link href="/" className="text-green underline underline-offset-2">Back to sorted.co.za</Link></p>
    </main>
  );
}
