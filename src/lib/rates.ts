/**
 * Media kit suggested rate ranges — SA benchmarks, hardcoded for MVP.
 * Bands by primary-platform follower count. Rate editing is v1.1.
 */
type RateRange = { label: string; low: number; high: number };

const BANDS: { min: number; max: number; instagram: RateRange[]; tiktok: RateRange[]; youtube: RateRange[] }[] = [
  {
    min: 0, max: 5_000,
    instagram: [
      { label: "Instagram Reel", low: 800, high: 1_800 },
      { label: "Story set (3)", low: 400, high: 900 },
    ],
    tiktok: [{ label: "TikTok video", low: 700, high: 1_600 }],
    youtube: [{ label: "YouTube integration", low: 1_500, high: 3_500 }],
  },
  {
    min: 5_000, max: 15_000,
    instagram: [
      { label: "Instagram Reel", low: 2_000, high: 4_000 },
      { label: "Story set (3)", low: 900, high: 1_500 },
    ],
    tiktok: [{ label: "TikTok video", low: 1_800, high: 3_500 }],
    youtube: [{ label: "YouTube integration", low: 3_500, high: 7_000 }],
  },
  {
    min: 15_000, max: 30_000,
    instagram: [
      { label: "Instagram Reel", low: 4_500, high: 6_000 },
      { label: "Story set (3)", low: 1_500, high: 2_200 },
    ],
    tiktok: [{ label: "TikTok video", low: 3_800, high: 5_200 }],
    youtube: [{ label: "YouTube integration", low: 7_000, high: 12_000 }],
  },
  {
    min: 30_000, max: 100_000,
    instagram: [
      { label: "Instagram Reel", low: 6_500, high: 14_000 },
      { label: "Story set (3)", low: 2_500, high: 5_000 },
    ],
    tiktok: [{ label: "TikTok video", low: 5_500, high: 12_000 }],
    youtube: [{ label: "YouTube integration", low: 12_000, high: 28_000 }],
  },
  {
    min: 100_000, max: Infinity,
    instagram: [
      { label: "Instagram Reel", low: 15_000, high: 40_000 },
      { label: "Story set (3)", low: 5_500, high: 12_000 },
    ],
    tiktok: [{ label: "TikTok video", low: 12_000, high: 35_000 }],
    youtube: [{ label: "YouTube integration", low: 28_000, high: 80_000 }],
  },
];

export function suggestedRates(
  primaryPlatform: "instagram" | "tiktok" | "youtube" | "other",
  followerCounts: Record<string, number>,
): RateRange[] {
  const platform = primaryPlatform === "other" ? "instagram" : primaryPlatform;
  const count = followerCounts[platform] ?? Math.max(0, ...Object.values(followerCounts), 0);
  const band = BANDS.find((b) => count >= b.min && count < b.max) ?? BANDS[0];
  const rates = [...band[platform]];
  // Show one cross-platform rate when the creator has meaningful presence there.
  for (const other of ["instagram", "tiktok", "youtube"] as const) {
    if (other !== platform && (followerCounts[other] ?? 0) >= 5_000) {
      rates.push(band[other][0]);
    }
  }
  return rates;
}
