/**
 * ZAR everywhere. Dates as "31 Aug 2026". Timestamps stored UTC, rendered SAST.
 */
const SAST = "Africa/Johannesburg";

export function formatRand(amount: number, opts: { cents?: boolean } = {}): string {
  const { cents = false } = opts;
  const formatted = new Intl.NumberFormat("en-ZA", {
    minimumFractionDigits: cents ? 2 : 0,
    maximumFractionDigits: cents ? 2 : 0,
  }).format(amount);
  // en-ZA uses spaces + commas inconsistently across runtimes; normalise to comma thousands.
  return "R" + formatted.replace(/\u00a0|\s/g, ",");
}

export function formatDate(date: string | Date): string {
  const d = typeof date === "string" ? new Date(date + (date.length === 10 ? "T12:00:00" : "")) : date;
  return new Intl.DateTimeFormat("en-ZA", {
    day: "numeric",
    month: "short",
    year: "numeric",
    timeZone: SAST,
  }).format(d);
}

export function formatDateTime(date: string | Date): string {
  const d = typeof date === "string" ? new Date(date) : date;
  return new Intl.DateTimeFormat("en-ZA", {
    day: "numeric",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
    hour12: false,
    timeZone: SAST,
  }).format(d);
}

export function todayISO(): string {
  return new Date().toLocaleDateString("en-CA", { timeZone: SAST }); // yyyy-mm-dd
}

export function daysUntil(dateISO: string): number {
  const now = new Date(todayISO() + "T00:00:00");
  const then = new Date(dateISO + "T00:00:00");
  return Math.ceil((then.getTime() - now.getTime()) / 86_400_000);
}

export function greeting(name: string): string {
  const hour = Number(
    new Intl.DateTimeFormat("en-ZA", { hour: "numeric", hour12: false, timeZone: SAST }).format(new Date()),
  );
  const part = hour < 12 ? "Good morning" : hour < 17 ? "Good afternoon" : "Good evening";
  return `${part}, ${name}.`;
}
