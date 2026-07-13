import Link from "next/link";
import { createClient } from "@/lib/supabase/server";
import { MediaKitCard } from "@/components/domain/media-kit-card";
import { CopyLinkButton } from "@/components/domain/copy-link-button";
import { EmptyState } from "@/components/domain/empty-state";
import { Button } from "@/components/ui/button";

export default async function MediaKitPage() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  const { data: profile } = await supabase
    .from("users_profile")
    .select("creator_name, handle, primary_platform, follower_counts, city, contact_email")
    .eq("id", user!.id)
    .single();

  const hasStats =
    profile?.handle &&
    Object.values((profile?.follower_counts as Record<string, number>) ?? {}).some((v) => v > 0);

  if (!hasStats) {
    return (
      <div className="space-y-5">
        <h1 className="font-[family-name:var(--font-display)] text-2xl font-semibold text-ink">Media kit</h1>
        <EmptyState
          message="Add your platform stats and we'll build your media kit."
          ctaLabel="Update stats"
          ctaHref="/settings"
        />
      </div>
    );
  }

  const publicUrl = `${process.env.NEXT_PUBLIC_APP_URL ?? "https://sorted.co.za"}/kit/${profile!.handle}`;

  return (
    <div className="mx-auto max-w-xl space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="font-[family-name:var(--font-display)] text-2xl font-semibold text-ink">Media kit</h1>
        <div className="flex gap-2">
          <CopyLinkButton url={publicUrl} />
          <Link href="/settings"><Button variant="ghost" size="sm">Edit follower counts</Button></Link>
        </div>
      </div>

      <MediaKitCard
        creatorName={profile!.creator_name ?? ""}
        handle={profile!.handle!}
        primaryPlatform={profile!.primary_platform ?? "instagram"}
        followerCounts={(profile!.follower_counts as Record<string, number>) ?? {}}
        city={profile!.city ?? "other"}
        contactEmail={profile!.contact_email}
      />

      <p className="money text-center text-xs text-ink-2">{publicUrl.replace(/^https?:\/\//, "")}</p>
    </div>
  );
}
