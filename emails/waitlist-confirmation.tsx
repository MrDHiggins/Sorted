import { Text } from "@react-email/components";
import { EmailLayout, Headline, brand } from "./components/layout";

export default function WaitlistConfirmationEmail({ name }: { name?: string | null }) {
  return (
    <EmailLayout preview="You're on the Sorted waitlist.">
      <Headline>You&rsquo;re on the list{name ? `, ${name}` : ""}.</Headline>
      <Text style={{ fontSize: 15, lineHeight: 1.6, color: brand.ink }}>
        We&rsquo;re launching to a small group of SA creators first. We&rsquo;ll email you when
        your spot opens — one email then, maybe two before launch. That&rsquo;s it.
      </Text>
    </EmailLayout>
  );
}
