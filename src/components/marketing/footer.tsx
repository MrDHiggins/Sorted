import Link from "next/link";
import { Logo } from "@/components/domain/logo";

export function MarketingFooter() {
  return (
    <footer className="border-t border-line px-6 py-12 text-sm text-ink-2">
      <div className="mx-auto flex max-w-6xl flex-wrap items-start justify-between gap-8">
        <div>
          <Logo className="text-xl" />
          <p className="money mt-2 text-xs">Made in Cape Town 🌱</p>
        </div>
        <div className="flex flex-wrap gap-6">
          <a href="https://instagram.com" rel="noopener noreferrer" target="_blank" className="hover:text-ink">Instagram</a>
          <a href="https://linkedin.com" rel="noopener noreferrer" target="_blank" className="hover:text-ink">LinkedIn</a>
          <Link href="/privacy" className="hover:text-ink">Privacy Policy</Link>
          <Link href="/terms" className="hover:text-ink">Terms</Link>
          <a href="mailto:hello@sorted.co.za" className="hover:text-ink">hello@sorted.co.za</a>
        </div>
      </div>
    </footer>
  );
}
