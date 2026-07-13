"use client";

import { useRouter } from "next/navigation";

export function YearSelect({ years, current }: { years: string[]; current: string }) {
  const router = useRouter();
  return (
    <select
      value={current}
      aria-label="Tax year"
      onChange={(e) => router.push(`/tax?year=${encodeURIComponent(e.target.value)}`)}
      className="money rounded-xl border border-line bg-card px-3 py-2 text-sm focus:border-green focus:outline-none"
    >
      {years.map((y) => (
        <option key={y} value={y}>{y}</option>
      ))}
    </select>
  );
}
