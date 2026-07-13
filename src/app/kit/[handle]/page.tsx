import Link from "next/link";
import { notFound } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { MediaKitCard } from "@/components/domain/media-kit-card";
import { Logo } from "@/components/domain/logo";
import type { Metadata } from "next";

export async function generateMetadata({ params }: { params: Promise<{ handle: string }> }): Promise<Metadata> {
  const { handle } = await params;
  return { title: `@${handle} — media kit · sorted.` };
}

export default async function PublicKitPage({ params }: { params: Promise<{ handle: string }> }) {
  const { handle } = await params;
  const supabase = await createClient();
  // Public read via security-definer function — anon key, no auth needed.
  const { data } = await supabase.rpc("public_media_kit", { kit_handle: handle });
  const kit = data?.[0];
  if (!kit) notFound();

  return (
    <main className="min-h-dvh bg-paper px-4 py-10">
      <div className="mx-auto max-w-xl space-y-6">
        <MediaKitCard
          creatorName={kit.creator_name ?? ""}
          handle={kit.handle ?? handle}
          primaryPlatform={kit.primary_platform ?? "instagram"}
          followerCounts={(kit.follower_counts as Record<string, number>) ?? {}}
          city={kit.city ?? "other"}
          contactEmail={kit.contact_email}
        />
        {/* Subtle, brand-safe CTA */}
        <p className="text-center text-sm text-ink-2">
          Want your own media kit?{" "}
          <Link href="/" className="text-green underline underline-offset-2">Try <span className="font-[family-name:var(--font-display)] font-semibold text-ink">sorted<span className="text-gold">.</span></span></Link>
        </p>
        <div className="text-center"><Logo className="text-lg opacity-60" /></div>
      </div>
    </main>
  );
}
