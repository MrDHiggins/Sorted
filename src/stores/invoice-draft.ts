import { create } from "zustand";

export type DraftLine = {
  description: string;
  quantity: number;
  unit_price: number;
  usage_rights_period: string;
};

type InvoiceDraftState = {
  draftId: string | null;
  brandId: string | null;
  brandName: string | null;
  lines: DraftLine[];
  invoiceNumber: string;
  issueDate: string;
  dueDate: string;
  notes: string;
  setDraftId: (id: string) => void;
  setBrand: (id: string, name: string) => void;
  setLines: (lines: DraftLine[]) => void;
  setDetails: (d: Partial<Pick<InvoiceDraftState, "invoiceNumber" | "issueDate" | "dueDate" | "notes">>) => void;
  reset: () => void;
};

const initial = {
  draftId: null,
  brandId: null,
  brandName: null,
  lines: [{ description: "", quantity: 1, unit_price: 0, usage_rights_period: "" }],
  invoiceNumber: "",
  issueDate: "",
  dueDate: "",
  notes: "",
};

export const useInvoiceDraft = create<InvoiceDraftState>((set) => ({
  ...initial,
  setDraftId: (draftId) => set({ draftId }),
  setBrand: (brandId, brandName) => set({ brandId, brandName }),
  setLines: (lines) => set({ lines }),
  setDetails: (d) => set(d),
  reset: () => set(initial),
}));
