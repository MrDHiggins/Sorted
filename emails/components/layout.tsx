/**
 * Shared email frame — the Sorted brand in inbox-safe form.
 * Fraunces/DM fonts degrade to Georgia/Helvetica where webfonts are blocked.
 */
import {
  Html, Head, Font, Body, Container, Section, Text, Link, Hr,
} from "@react-email/components";

export const brand = {
  paper: "#FBFAF5", tint: "#EDF1E8", ink: "#17251D", ink2: "#55624F",
  green: "#1C5C41", greenDeep: "#10382A", gold: "#CBA24E", line: "#E2E0D2",
};

export const mono = { fontFamily: "'DM Mono', 'Courier New', monospace" };

export function EmailLayout({ preview, children }: { preview: string; children: React.ReactNode }) {
  return (
    <Html lang="en-ZA">
      <Head>
        <Font fontFamily="Fraunces" fallbackFontFamily="Georgia"
          webFont={{ url: "https://fonts.gstatic.com/s/fraunces/v31/6NUh8FyLNQOQZAnv9bYEvDiIdE9Ea92uemAk_WBq8U_9v0c2Wa0K7iN7hzFUPJH58nib1603gg7S2nfgRYIctxujDvTShUtWNg.ttf", format: "truetype" }}
        />
        <Font fontFamily="DM Sans" fallbackFontFamily="Helvetica"
          webFont={{ url: "https://fonts.gstatic.com/s/dmsans/v15/rP2tp2ywxg089UriI5-g4vlH9VoD8CmcqZG40F9JadbnoEwAopxRR232VGM.ttf", format: "truetype" }}
        />
      </Head>
      <Body style={{ backgroundColor: brand.paper, margin: 0, padding: "32px 12px", color: brand.ink, fontFamily: "'DM Sans', Helvetica, sans-serif" }}>
        <Container style={{ maxWidth: 520, backgroundColor: "#FFFFFF", border: `1px solid ${brand.line}`, borderRadius: 16, padding: "32px 36px" }}>
          <Text style={{ fontFamily: "Fraunces, Georgia, serif", fontWeight: 600, fontSize: 22, margin: "0 0 24px" }}>
            sorted<span style={{ color: brand.gold }}>.</span>
          </Text>
          <span style={{ display: "none" }}>{preview}</span>
          {children}
          <Hr style={{ borderColor: brand.line, margin: "28px 0 16px" }} />
          <Text style={{ fontSize: 12, color: brand.ink2, margin: 0 }}>
            sorted. — invoicing, tax and media kits for South African creators.{" "}
            <Link href="https://sorted.co.za" style={{ color: brand.green }}>sorted.co.za</Link>
          </Text>
          <Text style={{ ...mono, fontSize: 11, color: brand.ink2, marginTop: 6 }}>Made in Cape Town 🌱</Text>
        </Container>
      </Body>
    </Html>
  );
}

export function Headline({ children }: { children: React.ReactNode }) {
  return (
    <Text style={{ fontFamily: "Fraunces, Georgia, serif", fontWeight: 600, fontSize: 24, lineHeight: 1.25, margin: "0 0 14px" }}>
      {children}
    </Text>
  );
}

export function Cta({ href, children }: { href: string; children: React.ReactNode }) {
  return (
    <Section style={{ margin: "22px 0" }}>
      <Link href={href} style={{
        display: "inline-block", backgroundColor: brand.green, color: "#FFFFFF",
        padding: "12px 22px", borderRadius: 12, fontSize: 15, fontWeight: 500, textDecoration: "none",
      }}>
        {children}
      </Link>
    </Section>
  );
}
