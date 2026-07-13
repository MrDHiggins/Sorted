"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Dialog } from "@/components/ui/dialog";
import { EmptyState } from "@/components/domain/empty-state";
import { toast } from "@/components/ui/toaster";
import { upsertBrand, deleteBrand } from "@/lib/actions/brands";
import type { Brand } from "@/lib/db.types";

export function BrandsView({ brands }: { brands: Brand[] }) {
  const router = useRouter();
  const [editing, setEditing] = useState<Brand | "new" | null>(null);
  const [confirmDelete, setConfirmDelete] = useState<Brand | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  const current = editing === "new" ? null : editing;

  async function submit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setBusy(true); setError(null);
    const res = await upsertBrand(new FormData(e.currentTarget));
    setBusy(false);
    if (res.error) return setError(res.error);
    toast(current ? "Brand updated." : "Brand added.");
    setEditing(null);
    router.refresh();
  }

  async function remove(brand: Brand) {
    const res = await deleteBrand(brand.id);
    if (res.error) { setError(res.error); return; }
    toast(`${brand.name} deleted.`);
    setConfirmDelete(null);
    router.refresh();
  }

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="font-[family-name:var(--font-display)] text-2xl font-semibold text-ink">Brands</h1>
        <Button onClick={() => setEditing("new")}>Add a brand</Button>
      </div>

      {brands.length === 0 ? (
        <EmptyState
          message="Add the brands you work with here — invoicing gets faster every time."
          ctaLabel="Add a brand"
          onCtaClick={() => setEditing("new")}
        />
      ) : (
        <div className="overflow-x-auto rounded-2xl border border-line bg-card">
          <table className="w-full text-[15px]">
            <thead>
              <tr className="border-b border-line text-left text-[13px] text-ink-2">
                <th className="px-5 py-3 font-medium">Brand</th>
                <th className="hidden px-5 py-3 font-medium sm:table-cell">Contact</th>
                <th className="hidden px-5 py-3 font-medium md:table-cell">Email</th>
                <th className="hidden px-5 py-3 font-medium md:table-cell">Phone</th>
              </tr>
            </thead>
            <tbody>
              {brands.map((b) => (
                <tr key={b.id} className="cursor-pointer border-b border-line last:border-0 hover:bg-tint/40"
                  onClick={() => setEditing(b)}>
                  <td className="px-5 py-3.5 font-medium text-ink">{b.name}</td>
                  <td className="hidden px-5 py-3.5 text-ink-2 sm:table-cell">{b.contact_person ?? "—"}</td>
                  <td className="hidden px-5 py-3.5 text-ink-2 md:table-cell">{b.email ?? "—"}</td>
                  <td className="money hidden px-5 py-3.5 text-sm text-ink-2 md:table-cell">{b.phone ?? "—"}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      <Dialog
        open={editing !== null}
        onClose={() => setEditing(null)}
        title={current ? `Edit ${current.name}` : "Add a brand"}
      >
        <form onSubmit={submit} className="space-y-4">
          {current && <input type="hidden" name="id" value={current.id} />}
          <div>
            <Label htmlFor="b-name">Brand name</Label>
            <Input id="b-name" name="name" defaultValue={current?.name} required placeholder="Woolworths" />
          </div>
          <div className="grid gap-3 sm:grid-cols-2">
            <div>
              <Label htmlFor="b-contact">Contact person</Label>
              <Input id="b-contact" name="contact_person" defaultValue={current?.contact_person ?? ""} placeholder="Naledi from partnerships" />
            </div>
            <div>
              <Label htmlFor="b-email">Email</Label>
              <Input id="b-email" name="email" type="email" defaultValue={current?.email ?? ""} />
            </div>
            <div>
              <Label htmlFor="b-phone">Phone <span className="text-ink-2/70">(for WhatsApp nudges)</span></Label>
              <Input id="b-phone" name="phone" className="money" defaultValue={current?.phone ?? ""} placeholder="072 000 0000" />
            </div>
            <div>
              <Label htmlFor="b-vat">VAT number</Label>
              <Input id="b-vat" name="vat_number" className="money" defaultValue={current?.vat_number ?? ""} />
            </div>
          </div>
          <div>
            <Label htmlFor="b-notes">Notes</Label>
            <Textarea id="b-notes" name="notes" defaultValue={current?.notes ?? ""} placeholder="Pays in 30 days, likes a PO number on the invoice." />
          </div>
          {error && <p className="text-sm text-danger">{error}</p>}
          <div className="flex items-center justify-between">
            {current ? (
              <button type="button" className="text-sm text-danger underline underline-offset-2"
                onClick={() => { setEditing(null); setConfirmDelete(current); }}>
                Delete brand
              </button>
            ) : <span />}
            <Button disabled={busy}>{busy ? "Saving…" : current ? "Save changes" : "Add brand"}</Button>
          </div>
        </form>
      </Dialog>

      <Dialog open={confirmDelete !== null} onClose={() => setConfirmDelete(null)}
        title={`Delete ${confirmDelete?.name}?`}>
        <p className="text-[15px] text-ink-2">
          If this brand has invoices, we&rsquo;ll stop and show you which ones — nothing gets orphaned.
        </p>
        {error && <p className="mt-2 text-sm text-danger">{error}</p>}
        <div className="mt-5 flex justify-end gap-2">
          <Button variant="ghost" onClick={() => setConfirmDelete(null)}>Keep it</Button>
          <Button variant="danger" onClick={() => confirmDelete && remove(confirmDelete)}>Delete brand</Button>
        </div>
      </Dialog>
    </div>
  );
}
