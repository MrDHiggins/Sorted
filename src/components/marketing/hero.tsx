import { Button } from "@/components/ui/button";

export function Hero() {
  return (
    <header className="overflow-hidden px-6 py-20 md:py-24">
      <div className="mx-auto grid max-w-6xl items-center gap-14 md:grid-cols-[46%_54%]">
        <div>
          <h1 className="font-[family-name:var(--font-display)] text-[clamp(2.5rem,4.8vw,3.9rem)] font-semibold leading-[1.12] tracking-tight text-ink">
            Send the invoice.{" "}
            <span className="italic font-medium text-green">We&rsquo;ll handle the&nbsp;tax.</span>
          </h1>
          <p className="mt-5 max-w-md text-[19px] text-ink-2">
            Sorted is invoicing, tax estimates and media kits built for South African creators.
            Know what SARS will want before they ask — from <span className="money-key">R99/month</span>.
          </p>
          <div className="mt-8 flex flex-wrap gap-3">
            <a href="#waitlist"><Button size="lg">Join the waitlist</Button></a>
            <a href="#product"><Button variant="ghost" size="lg">See how it works</Button></a>
          </div>
          <p className="mt-5 text-sm text-ink-2">
            <span className="mr-2 inline-block h-1.5 w-1.5 rounded-full bg-green align-middle" />
            Be first on the waitlist
          </p>
        </div>
        <DashboardMock />
      </div>
    </header>
  );
}

function DashboardMock() {
  const rows = [
    { brand: "Woolworths", desc: "2× Reels + Stories · INV-0027", amt: "R15,000", status: "Due 25 Jul", tone: "unpaid" },
    { brand: "MTN", desc: "Campaign: #MakeItHappen · INV-0026", amt: "R22,500", status: "Paid", tone: "paid" },
    { brand: "Takealot", desc: "Unboxing + link in bio · INV-0025", amt: "R8,500", status: "Paid", tone: "paid" },
    { brand: "Nando's", desc: "TikTok series (3 posts) · INV-0024", amt: "R12,000", status: "14 days overdue", tone: "overdue" },
  ];
  const toneClass: Record<string, string> = {
    paid: "bg-tint text-green",
    unpaid: "bg-[#F6EFD9] text-brass",
    overdue: "bg-danger-tint text-danger",
  };
  return (
    <div className="overflow-hidden rounded-[20px] border border-line bg-card text-sm shadow-[0_24px_60px_-24px_rgba(23,37,29,0.22)]" aria-label="Preview of the Sorted dashboard">
      <div className="flex items-center justify-between border-b border-line bg-[#FDFDFA] px-4 py-3">
        <div className="flex gap-1.5">{[0, 1, 2].map((i) => <i key={i} className="h-2 w-2 rounded-full bg-line" />)}</div>
        <span className="font-[family-name:var(--font-display)] font-semibold">sorted<span className="text-gold">.</span></span>
        <span className="money rounded-full border border-line bg-paper px-2.5 py-0.5 text-[11px] text-ink-2">Tax year 2026/27</span>
      </div>
      <div className="grid bg-green-deep text-white sm:grid-cols-2">
        <div className="p-5">
          <p className="money text-[11px] uppercase tracking-widest text-[#B9CDBF]">Set aside for SARS so far</p>
          <p className="money mt-1 text-[22px] text-gold">R28,340</p>
          <p className="mt-1 text-xs text-[#B9CDBF]">Live estimate · updates with every invoice</p>
        </div>
        <div className="border-t border-white/15 p-5 sm:border-l sm:border-t-0">
          <p className="money text-[11px] uppercase tracking-widest text-[#B9CDBF]">Next provisional payment</p>
          <p className="money mt-1 text-[22px]">31 Aug 2026</p>
          <p className="mt-1 text-xs text-[#B9CDBF]">51 days away · we&rsquo;ll remind you on 17 Aug</p>
        </div>
      </div>
      <p className="money px-5 pb-2 pt-4 text-[11px] uppercase tracking-widest text-ink-2">Recent invoices</p>
      {rows.map((r) => (
        <div key={r.brand} className="grid grid-cols-[1fr_auto_auto] items-center gap-3 border-t border-line px-5 py-3">
          <div className="min-w-0">
            <p className="truncate font-medium text-ink">{r.brand}</p>
            <p className="truncate text-xs text-ink-2">{r.desc}</p>
          </div>
          <span className="money">{r.amt}</span>
          <span className={`rounded-full px-2.5 py-0.5 text-[11px] font-medium ${toneClass[r.tone]}`}>{r.status}</span>
        </div>
      ))}
      <div className="flex justify-between border-t border-line bg-[#FDFDFA] px-5 py-3 text-xs text-ink-2">
        <span>Invoiced this tax year: <span className="money">R187,450</span></span>
        <span className="hidden sm:block">3 deductible expenses to review</span>
      </div>
    </div>
  );
}
