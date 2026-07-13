import { MoneyAmount } from "@/components/domain/money-amount";
import { suggestedRates } from "@/lib/rates";
import type { Platform, City } from "@/lib/db.types";

const CITY_LABELS: Record<City, string> = {
  cape_town: "Cape Town",
  johannesburg: "Johannesburg",
  durban: "Durban",
  pretoria: "Pretoria",
  other: "South Africa",
};

const PLATFORM_LABELS: Record<Platform, string> = {
  instagram: "Instagram",
  tiktok: "TikTok",
  youtube: "YouTube",
  other: "Multi-platform",
};

export function MediaKitCard({
  creatorName,
  handle,
  primaryPlatform,
  followerCounts,
  city,
  contactEmail,
}: {
  creatorName: string;
  handle: string;
  primaryPlatform: Platform;
  followerCounts: Record<string, number>;
  city: City;
  contactEmail: string | null;
}) {
  const rates = suggestedRates(primaryPlatform, followerCounts);
  const stats = (["instagram", "tiktok", "youtube"] as const).filter((p) => (followerCounts[p] ?? 0) > 0);

  return (
    <div className="overflow-hidden rounded-3xl border border-line bg-card">
      <div className="bg-green-deep px-7 py-8 text-white">
        <div className="flex items-center gap-4">
          <span className="flex h-14 w-14 items-center justify-center rounded-full bg-white/10 font-[family-name:var(--font-display)] text-2xl italic">
            {creatorName.charAt(0).toUpperCase()}
          </span>
          <div>
            <h1 className="font-[family-name:var(--font-display)] text-2xl font-semibold">{creatorName}</h1>
            <p className="money mt-0.5 text-sm text-[#C4D6C9]">
              @{handle} · {PLATFORM_LABELS[primaryPlatform]} · {CITY_LABELS[city]}
            </p>
          </div>
        </div>
      </div>

      {stats.length > 0 && (
        <div className="grid grid-cols-3 gap-3 border-b border-line px-7 py-5">
          {stats.map((p) => (
            <div key={p} className="rounded-xl border border-line bg-paper px-3 py-3 text-center">
              <p className="money text-lg text-ink">{new Intl.NumberFormat("en-ZA").format(followerCounts[p])}</p>
              <p className="text-xs text-ink-2">{PLATFORM_LABELS[p]}</p>
            </div>
          ))}
        </div>
      )}

      <div className="px-7 py-5">
        <h2 className="mb-2 text-[13px] font-medium uppercase tracking-wide text-ink-2">Suggested rates</h2>
        {rates.map((r) => (
          <div key={r.label} className="flex justify-between border-t border-dashed border-line py-2.5 text-[15px] first:border-0">
            <span className="text-ink-2">{r.label}</span>
            <span>
              <MoneyAmount amount={r.low} /> – <MoneyAmount amount={r.high} />
            </span>
          </div>
        ))}
        <p className="mt-2 text-xs text-ink-2">SA benchmark ranges. Final rates are quoted per brief.</p>
      </div>

      {contactEmail && (
        <div className="border-t border-line bg-tint px-7 py-4">
          <p className="text-sm text-ink">
            Bookings: <a href={`mailto:${contactEmail}`} className="text-green underline underline-offset-2">{contactEmail}</a>
          </p>
        </div>
      )}
    </div>
  );
}
