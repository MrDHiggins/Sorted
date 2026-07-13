import type { Metadata } from "next";
import Script from "next/script";
import "./globals.css";
import { fraunces, dmSans, dmMono } from "@/lib/fonts";
import { Toaster } from "@/components/ui/toaster";

export const metadata: Metadata = {
  title: "sorted. — Send the invoice. We'll handle the tax.",
  description:
    "Invoicing, tax estimates and media kits built for South African creators. Know what SARS will want before they ask — from R99/month.",
  icons: { icon: "/favicon.svg" },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  const plausibleDomain = process.env.NEXT_PUBLIC_PLAUSIBLE_DOMAIN;
  return (
    <html lang="en-ZA" className={`${fraunces.variable} ${dmSans.variable} ${dmMono.variable}`}>
      <body>
        {children}
        <Toaster />
        {plausibleDomain && (
          <Script
            defer
            data-domain={plausibleDomain}
            src="https://plausible.io/js/script.js"
          />
        )}
      </body>
    </html>
  );
}
