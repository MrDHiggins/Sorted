import { Logo } from "@/components/domain/logo";

export function AuthCard({ title, sub, children }: { title: string; sub?: string; children: React.ReactNode }) {
  return (
    <main className="flex min-h-dvh items-center justify-center bg-paper px-4">
      <div className="w-full max-w-sm">
        <div className="mb-8 text-center">
          <Logo className="text-3xl" />
        </div>
        <div className="rounded-2xl border border-line bg-card p-7">
          <h1 className="font-[family-name:var(--font-display)] text-2xl font-semibold text-ink">{title}</h1>
          {sub && <p className="mt-1.5 text-sm text-ink-2">{sub}</p>}
          <div className="mt-6">{children}</div>
        </div>
      </div>
    </main>
  );
}
