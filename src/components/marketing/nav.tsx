"use client";

import { useState } from "react";
import Link from "next/link";
import { Logo } from "@/components/domain/logo";
import { Button } from "@/components/ui/button";

export function MarketingNav() {
  const [open, setOpen] = useState(false);
  return (
    <nav className="sticky top-0 z-50 border-b border-line bg-paper/85 backdrop-blur">
      <div className="mx-auto flex h-[68px] max-w-6xl items-center justify-between px-6">
        <Logo className="text-2xl" />
        <ul className="hidden items-center gap-8 text-[15px] text-ink-2 md:flex">
          <li><a href="#product" className="hover:text-ink">Product</a></li>
          <li><a href="#pricing" className="hover:text-ink">Pricing</a></li>
          <li><Link href="/login" className="hover:text-ink">Log in</Link></li>
        </ul>
        <div className="flex items-center gap-3">
          <a href="#waitlist" className="hidden md:block"><Button size="sm">Join the waitlist</Button></a>
          <button
            className="p-2 md:hidden" aria-label="Open menu" aria-expanded={open}
            onClick={() => setOpen((v) => !v)}
          >
            <span className={`mb-1.5 block h-0.5 w-5 bg-ink transition-transform ${open ? "translate-y-2 rotate-45" : ""}`} />
            <span className={`mb-1.5 block h-0.5 w-5 bg-ink transition-opacity ${open ? "opacity-0" : ""}`} />
            <span className={`block h-0.5 w-5 bg-ink transition-transform ${open ? "-translate-y-2 -rotate-45" : ""}`} />
          </button>
        </div>
      </div>
      {open && (
        <div className="flex flex-col gap-1 border-t border-line bg-paper px-6 pb-5 pt-2 md:hidden">
          {[["#product", "Product"], ["#pricing", "Pricing"], ["/login", "Log in"]].map(([href, label]) => (
            <a key={href} href={href} onClick={() => setOpen(false)} className="border-b border-line py-3 text-ink">{label}</a>
          ))}
          <a href="#waitlist" onClick={() => setOpen(false)} className="mt-3"><Button className="w-full">Join the waitlist</Button></a>
        </div>
      )}
    </nav>
  );
}
