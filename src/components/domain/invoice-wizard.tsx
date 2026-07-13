"use client";

/**
 * The 11pm flow. Four steps, autosaves as a draft after every step,
 * mobile-first. The creator who just closed a R15,000 deal should be
 * in bed within a minute of opening this.
 */
import { useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { Plus, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { MoneyAmount } from "@/components/domain/money-amount";
import { toast } from "@/components/ui/toaster";
import { useInvoiceDraft, type DraftLine } from "@/stores/invoice-draft";
import { saveInvoice } from "@/lib/actions/invoices";
import { upsertBrand } from "@/lib/actions/brands";
import { formatDate } from "@/lib/format";

const SUGGESTIONS = [
  "1x Instagram Reel",
  "3x Instagram Stories",
  "1x TikTok video",
  "1x YouTube integration",
  "1x UGC video (raw)",
  "3 months organic usage rights",
];

type BrandOption = { id: string; name: string; contact_person: string | null };

export function InvoiceWizard(props: {
  brands: BrandOption[];
  isVatRegistered: boolean;
  suggestedNumber: string;
  defaultIssueDate: string;
  defaultDueDate: string;
  creator: {
    name: string;
    taxNumber: string | null;
    vatNumber: string | null;
    email: string | null;
    banking: Record<string, string> | null;
  };
}) {
  const router = useRouter();
  const draft = useInvoiceDraft();
  const [step, setStep] = useState(1);
  const [brands, setBrands] = useState(props.brands);
  const [brandSearch, setBrandSearch] = useState("");
  const [addingBrand, setAddingBrand] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  const invoiceNumber = draft.invoiceNumber || props.suggestedNumber;
  const issueDate = draft.issueDate || props.defaultIssueDate;
  const dueDate = draft.dueDate || props.defaultDueDate;

  const subtotal = useMemo(
    () => draft.lines.reduce((s, l) => s + (l.quantity || 0) * (l.unit_price || 0), 0),
    [draft.lines],
  );
  const vat = props.isVatRegistered ? Math.round(subtotal * 0.15 * 100) / 100 : 0;
  const total = subtotal + vat;

  const matchedBrands = brands.filter((b) =>
    b.name.toLowerCase().includes(brandSearch.toLowerCase()),
  );

  function payload() {
    return {
      brand_id: draft.brandId,
      invoice_number: invoiceNumber,
      issue_date: issueDate,
      due_date: dueDate,
      notes: draft.notes,
      line_items: draft.lines.filter((l) => l.description.trim() !== ""),
    };
  }

  /** Autosave the draft each time a step completes. Silent unless it fails. */
  async function autosaveDraft() {
    if (!draft.brandId) return;
    const validLines = draft.lines.filter((l) => l.description.trim() !== "");
    if (validLines.length === 0) return;
    const res = await saveInvoice(payload(), { draftId: draft.draftId, send: false });
    if (res.ok && res.id) draft.setDraftId(res.id);
  }

  async function addBrandInline(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setBusy(true);
    const res = await upsertBrand(new FormData(e.currentTarget));
    setBusy(false);
    if (res.error || !res.brand) return setError(res.error ?? "Try that again.");
    setBrands((b) => [...b, res.brand]);
    draft.setBrand(res.brand.id, res.brand.name);
    setAddingBrand(false);
    setStep(2);
  }

  function updateLine(i: number, patch: Partial<DraftLine>) {
    const lines = draft.lines.map((l, idx) => (idx === i ? { ...l, ...patch } : l));
    draft.setLines(lines);
  }

  async function finish(send: boolean) {
    setBusy(true);
    setError(null);
    const res = await saveInvoice(payload(), { draftId: draft.draftId, send });
    setBusy(false);
    if (res.error) return setError(res.error);
    if (send) {
      const link = `${window.location.origin}/invoices/${res.id}`;
      navigator.clipboard?.writeText(link).catch(() => {});
      toast(`Sent to ${draft.brandName}.`);
    } else {
      toast("Saved as draft.");
    }
    draft.reset();
    router.push(`/invoices/${res.id}`);
  }

  return (
    <div className="mx-auto max-w-2xl">
      <div className="mb-6 flex items-center justify-between">
        <h1 className="font-[family-name:var(--font-display)] text-2xl font-semibold text-ink">New invoice</h1>
        <span className="money text-xs text-ink-2">Step {step} of 4</span>
      </div>

      {/* STEP 1 — Brand */}
      {step === 1 && (
        <section className="space-y-4">
          <Label htmlFor="brand-search">Who&rsquo;s this invoice for?</Label>
          <Input
            id="brand-search"
            autoFocus
            placeholder="Start typing a brand name…"
            value={brandSearch}
            onChange={(e) => setBrandSearch(e.target.value)}
          />
          <div className="space-y-1.5">
            {matchedBrands.map((b) => (
              <button
                key={b.id}
                onClick={() => { draft.setBrand(b.id, b.name); setStep(2); }}
                className={`block w-full rounded-xl border px-4 py-3 text-left text-[15px] hover:border-green ${
                  draft.brandId === b.id ? "border-green bg-tint" : "border-line bg-card"
                }`}
              >
                <span className="font-medium text-ink">{b.name}</span>
                {b.contact_person && <span className="ml-2 text-sm text-ink-2">{b.contact_person}</span>}
              </button>
            ))}
            {!addingBrand ? (
              <button
                onClick={() => setAddingBrand(true)}
                className="flex w-full items-center gap-2 rounded-xl border border-dashed border-line px-4 py-3 text-[15px] text-green hover:border-green"
              >
                <Plus size={16} strokeWidth={1.5} />
                Add {brandSearch ? `"${brandSearch}"` : "a new brand"}
              </button>
            ) : (
              <form onSubmit={addBrandInline} className="space-y-3 rounded-xl border border-line bg-card p-4">
                <Input name="name" defaultValue={brandSearch} placeholder="Brand name" required autoFocus />
                <div className="grid gap-3 sm:grid-cols-2">
                  <Input name="contact_person" placeholder="Contact person (optional)" />
                  <Input name="email" type="email" placeholder="Email (optional)" />
                </div>
                <div className="flex gap-2">
                  <Button size="sm" disabled={busy}>Save brand</Button>
                  <Button size="sm" variant="ghost" type="button" onClick={() => setAddingBrand(false)}>Cancel</Button>
                </div>
              </form>
            )}
          </div>
          {error && <p className="text-sm text-danger">{error}</p>}
        </section>
      )}

      {/* STEP 2 — Deliverables */}
      {step === 2 && (
        <section className="space-y-4">
          <p className="text-[15px] text-ink-2">
            What did you make for <span className="font-medium text-ink">{draft.brandName}</span>?
          </p>
          {draft.lines.map((line, i) => (
            <div key={i} className="space-y-2 rounded-xl border border-line bg-card p-4">
              <Input
                list="deliverable-suggestions"
                placeholder='e.g. "1x Instagram Reel"'
                value={line.description}
                onChange={(e) => updateLine(i, { description: e.target.value })}
                autoFocus={i === draft.lines.length - 1}
              />
              <div className="grid grid-cols-[80px_1fr_1fr_auto] items-center gap-2">
                <Input
                  type="number" min={1} value={line.quantity} aria-label="Quantity"
                  className="money text-center"
                  onChange={(e) => updateLine(i, { quantity: Number(e.target.value) })}
                />
                <div className="relative">
                  <span className="money pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-sm text-ink-2">R</span>
                  <Input
                    type="number" min={0} step="0.01" money aria-label="Unit price"
                    value={line.unit_price || ""}
                    placeholder="0.00"
                    className="pl-7"
                    onChange={(e) => updateLine(i, { unit_price: Number(e.target.value) })}
                  />
                </div>
                <Input
                  placeholder="Usage rights (optional)"
                  value={line.usage_rights_period}
                  onChange={(e) => updateLine(i, { usage_rights_period: e.target.value })}
                />
                <button
                  aria-label="Remove line"
                  onClick={() => draft.setLines(draft.lines.filter((_, idx) => idx !== i))}
                  disabled={draft.lines.length === 1}
                  className="rounded-lg p-2 text-ink-2 hover:bg-tint disabled:opacity-30"
                >
                  <Trash2 size={16} strokeWidth={1.5} />
                </button>
              </div>
            </div>
          ))}
          <datalist id="deliverable-suggestions">
            {SUGGESTIONS.map((s) => <option key={s} value={s} />)}
          </datalist>
          <button
            onClick={() => draft.setLines([...draft.lines, { description: "", quantity: 1, unit_price: 0, usage_rights_period: "" }])}
            className="flex items-center gap-2 text-[15px] text-green"
          >
            <Plus size={16} strokeWidth={1.5} /> Add line
          </button>
          <div className="flex items-center justify-between border-t border-line pt-4">
            <span className="text-[15px] text-ink-2">Subtotal</span>
            <MoneyAmount amount={subtotal} cents className="text-lg" />
          </div>
        </section>
      )}

      {/* STEP 3 — Details */}
      {step === 3 && (
        <section className="space-y-4">
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <Label htmlFor="inv-number">Invoice number</Label>
              <Input id="inv-number" money value={invoiceNumber}
                onChange={(e) => draft.setDetails({ invoiceNumber: e.target.value })} />
            </div>
            <div>
              <Label htmlFor="issue">Issue date</Label>
              <Input id="issue" type="date" className="money" value={issueDate}
                onChange={(e) => draft.setDetails({ issueDate: e.target.value })} />
            </div>
            <div>
              <Label htmlFor="due">Due date</Label>
              <Input id="due" type="date" className="money" value={dueDate}
                onChange={(e) => draft.setDetails({ dueDate: e.target.value })} />
            </div>
          </div>
          <div>
            <Label htmlFor="notes">Notes <span className="text-ink-2/70">(appears on the PDF)</span></Label>
            <Textarea id="notes" value={draft.notes} placeholder="e.g. Content delivered 8 Jul. Please use reference INV-0028."
              onChange={(e) => draft.setDetails({ notes: e.target.value })} />
          </div>
          <div className="space-y-1.5 rounded-xl border border-line bg-card p-4">
            <div className="flex justify-between text-[15px]"><span className="text-ink-2">Subtotal</span><MoneyAmount amount={subtotal} cents /></div>
            {props.isVatRegistered && (
              <div className="flex justify-between text-[15px]"><span className="text-ink-2">VAT (15%)</span><MoneyAmount amount={vat} cents /></div>
            )}
            <div className="flex justify-between border-t border-line pt-2 text-lg font-medium">
              <span>Total due</span><MoneyAmount amount={total} cents emphasis />
            </div>
          </div>
        </section>
      )}

      {/* STEP 4 — Preview + send */}
      {step === 4 && (
        <section className="space-y-4">
          <InvoicePreview
            creator={props.creator}
            brandName={draft.brandName ?? ""}
            invoiceNumber={invoiceNumber}
            issueDate={issueDate}
            dueDate={dueDate}
            lines={draft.lines.filter((l) => l.description.trim() !== "")}
            subtotal={subtotal}
            vat={vat}
            total={total}
            isVatRegistered={props.isVatRegistered}
            notes={draft.notes}
          />
          {error && <p className="text-sm text-danger">{error}</p>}
        </section>
      )}

      {/* Wizard footer */}
      <div className="mt-6 flex items-center justify-between">
        {step > 1 ? (
          <Button variant="ghost" onClick={() => setStep(step - 1)} type="button">Back</Button>
        ) : <span />}
        {step < 4 ? (
          <Button
            type="button"
            disabled={(step === 1 && !draft.brandId) || (step === 2 && subtotal === 0)}
            onClick={async () => { setStep(step + 1); if (step >= 2) autosaveDraft(); }}
          >
            Next
          </Button>
        ) : (
          <div className="flex gap-2">
            <Button variant="ghost" type="button" disabled={busy} onClick={() => finish(false)}>Save as draft</Button>
            <Button type="button" disabled={busy} onClick={() => finish(true)}>{busy ? "Sending…" : "Send"}</Button>
          </div>
        )}
      </div>
    </div>
  );
}

/** In-page preview mirroring the PDF layout (the PDF itself renders via /api). */
export function InvoicePreview(props: {
  creator: { name: string; taxNumber: string | null; vatNumber: string | null; email: string | null; banking: Record<string, string> | null };
  brandName: string;
  invoiceNumber: string;
  issueDate: string;
  dueDate: string;
  lines: DraftLine[];
  subtotal: number;
  vat: number;
  total: number;
  isVatRegistered: boolean;
  notes: string;
}) {
  return (
    <div className="rounded-2xl border border-line bg-card p-6 sm:p-8">
      <div className="flex items-start justify-between border-b border-line pb-5">
        <div>
          <p className="money text-xs text-ink-2">{props.invoiceNumber} · {formatDate(props.issueDate)}</p>
          <h2 className="mt-1 font-[family-name:var(--font-display)] text-2xl font-semibold text-ink">
            {props.isVatRegistered ? "Tax invoice" : "Invoice"}
          </h2>
          <p className="mt-2 text-sm text-ink">{props.creator.name}</p>
          {props.creator.taxNumber && <p className="money text-xs text-ink-2">Tax no: {props.creator.taxNumber}</p>}
          {props.creator.vatNumber && <p className="money text-xs text-ink-2">VAT no: {props.creator.vatNumber}</p>}
        </div>
        <div className="text-right text-sm text-ink-2">
          <p className="font-medium text-ink">To: {props.brandName}</p>
          <p className="money mt-1 text-xs">Due: {formatDate(props.dueDate)}</p>
        </div>
      </div>
      <div className="space-y-2.5 py-5">
        {props.lines.map((l, i) => (
          <div key={i} className="flex justify-between gap-4 text-[15px]">
            <span className="text-ink-2">
              {l.description}
              {l.quantity > 1 && <span className="money text-xs"> ×{l.quantity}</span>}
              {l.usage_rights_period && <span className="text-xs"> · {l.usage_rights_period}</span>}
            </span>
            <MoneyAmount amount={l.quantity * l.unit_price} cents />
          </div>
        ))}
      </div>
      {props.isVatRegistered && (
        <div className="flex justify-between border-t border-line py-2 text-[15px]">
          <span className="text-ink-2">VAT (15%)</span>
          <MoneyAmount amount={props.vat} cents />
        </div>
      )}
      <div className="flex justify-between border-t border-ink pt-3 text-lg font-medium">
        <span>Total due</span>
        <MoneyAmount amount={props.total} cents emphasis />
      </div>
      {!props.isVatRegistered && (
        <p className="mt-3 text-xs text-ink-2">Not VAT registered — no VAT charged.</p>
      )}
      {props.notes && <p className="mt-3 text-sm text-ink-2">{props.notes}</p>}
      {props.creator.banking?.account_number && (
        <div className="money mt-5 rounded-xl bg-tint px-4 py-3 text-xs text-ink-2">
          {props.creator.banking.bank} · {props.creator.banking.account_holder} · Acc {props.creator.banking.account_number} · Branch {props.creator.banking.branch_code}
        </div>
      )}
      <p className="money mt-5 text-center text-[10px] text-ink-2/70">Sent via sorted.</p>
    </div>
  );
}
