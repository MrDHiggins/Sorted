"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  Home, FileText, Receipt, Briefcase, Calculator, Share2, Settings, LogOut, ChevronDown,
} from "lucide-react";
import { cn } from "@/lib/cn";
import { Logo } from "@/components/domain/logo";
import { createClient } from "@/lib/supabase/client";
import { useState } from "react";

const NAV = [
  { href: "/dashboard", label: "Dashboard", icon: Home },
  { href: "/invoices", label: "Invoices", icon: FileText },
  { href: "/expenses", label: "Expenses", icon: Receipt },
  { href: "/brands", label: "Brands", icon: Briefcase },
  { href: "/tax", label: "Tax", icon: Calculator },
  { href: "/media-kit", label: "Media kit", icon: Share2 },
  { href: "/settings", label: "Settings", icon: Settings },
];

export function AppShell({
  children,
  creatorName,
  onboardingComplete,
}: {
  children: React.ReactNode;
  creatorName: string;
  onboardingComplete: boolean;
}) {
  const pathname = usePathname();
  const router = useRouter();
  const [menuOpen, setMenuOpen] = useState(false);

  async function logOut() {
    await createClient().auth.signOut();
    router.push("/login");
  }

  return (
    <div className="min-h-dvh bg-paper md:flex">
      {/* Sidebar (desktop) */}
      <aside className="hidden w-60 shrink-0 flex-col border-r border-line bg-paper md:flex md:sticky md:top-0 md:h-dvh">
        <div className="px-6 py-5">
          <Logo href="/dashboard" className="text-2xl" />
        </div>
        <nav className="flex-1 px-3">
          {NAV.map(({ href, label, icon: Icon }) => {
            const active = pathname.startsWith(href);
            return (
              <Link
                key={href}
                href={href}
                className={cn(
                  "mb-1 flex items-center gap-3 rounded-xl px-3 py-2.5 text-[15px]",
                  active
                    ? "bg-tint font-medium text-green"
                    : "text-ink-2 hover:bg-tint/60 hover:text-ink",
                )}
              >
                <Icon size={18} strokeWidth={1.5} />
                {label}
              </Link>
            );
          })}
        </nav>
        <div className="border-t border-line px-6 py-4">
          <Logo href="/dashboard" className="text-base" />
          <p className="money mt-1 text-xs text-ink-2">Made in Cape Town 🌱</p>
        </div>
      </aside>

      <div className="flex min-w-0 flex-1 flex-col">
        {/* Top bar */}
        <header className="sticky top-0 z-40 flex items-center justify-between border-b border-line bg-paper/90 px-4 py-3 backdrop-blur md:px-8">
          <Logo href="/dashboard" className="text-xl md:invisible" />
          <div className="relative">
            <button
              onClick={() => setMenuOpen((v) => !v)}
              className="flex items-center gap-2 rounded-full border border-line bg-card py-1 pl-1 pr-3 text-sm text-ink hover:border-green"
              aria-expanded={menuOpen}
            >
              <span className="flex h-7 w-7 items-center justify-center rounded-full bg-green font-[family-name:var(--font-display)] italic text-white">
                {creatorName.charAt(0).toUpperCase() || "•"}
              </span>
              <span className="hidden sm:block">{creatorName}</span>
              <ChevronDown size={14} strokeWidth={1.5} />
            </button>
            {menuOpen && (
              <div className="absolute right-0 mt-2 w-44 rounded-xl border border-line bg-card p-1.5 shadow-lg">
                <Link href="/settings" onClick={() => setMenuOpen(false)}
                  className="block rounded-lg px-3 py-2 text-sm text-ink hover:bg-tint">Profile</Link>
                <Link href="/settings?tab=billing" onClick={() => setMenuOpen(false)}
                  className="block rounded-lg px-3 py-2 text-sm text-ink hover:bg-tint">Billing</Link>
                <button onClick={logOut}
                  className="flex w-full items-center gap-2 rounded-lg px-3 py-2 text-left text-sm text-ink hover:bg-tint">
                  <LogOut size={14} strokeWidth={1.5} /> Log out
                </button>
              </div>
            )}
          </div>
        </header>

        {/* Onboarding nag — persistent until complete */}
        {!onboardingComplete && !pathname.startsWith("/onboarding") && (
          <div className="flex items-center justify-between gap-4 border-b border-line bg-tint px-4 py-2.5 text-sm text-ink md:px-8">
            <span>Two minutes of setup and your invoices carry your details automatically.</span>
            <Link href="/onboarding" className="shrink-0 font-medium text-green underline underline-offset-2">
              Finish setup
            </Link>
          </div>
        )}

        <main className="mx-auto w-full max-w-5xl flex-1 px-4 pb-24 pt-6 md:px-8 md:pb-12">
          {children}
        </main>
      </div>

      {/* Bottom nav (mobile) — first five items; Media kit + Settings live in the avatar menu path */}
      <nav className="fixed inset-x-0 bottom-0 z-40 flex border-t border-line bg-paper/95 backdrop-blur md:hidden">
        {NAV.slice(0, 5).map(({ href, label, icon: Icon }) => {
          const active = pathname.startsWith(href);
          return (
            <Link
              key={href}
              href={href}
              className={cn(
                "flex flex-1 flex-col items-center gap-0.5 py-2.5 text-[11px]",
                active ? "text-green" : "text-ink-2",
              )}
            >
              <Icon size={20} strokeWidth={1.5} />
              {label}
            </Link>
          );
        })}
      </nav>
    </div>
  );
}
