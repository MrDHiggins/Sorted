import { Text } from "@react-email/components";
import { EmailLayout, Headline, Cta, brand } from "./components/layout";

export default function WelcomeEmail({ name = "there" }: { name?: string }) {
  return (
    <EmailLayout preview="Your creator business, sorted. Two minutes of setup to go.">
      <Headline>Welcome, {name}.</Headline>
      <Text style={{ fontSize: 15, lineHeight: 1.6, color: brand.ink }}>
        You&rsquo;re in. Two minutes of setup — your name, your handle, your tax details if you have
        them — and every invoice you send will carry them automatically. From your first paid
        invoice, we&rsquo;ll keep a live estimate of what SARS is going to want, so February never
        surprises you.
      </Text>
      <Cta href="https://sorted.co.za/onboarding">Finish setup</Cta>
    </EmailLayout>
  );
}
