/**
 * Hand-maintained row types for MVP.
 * Regenerate with `npm run db:types` once the Supabase project is linked.
 */
export type Tier = "free" | "starter" | "pro";
export type Platform = "instagram" | "tiktok" | "youtube" | "other";
export type City = "cape_town" | "johannesburg" | "durban" | "pretoria" | "other";
export type InvoiceStatus = "draft" | "sent" | "paid" | "overdue" | "cancelled";
export type ExpenseCategory =
  | "equipment" | "software" | "data_and_phone" | "home_studio"
  | "shoot_travel" | "wardrobe" | "other";

export type Profile = {
  id: string;
  creator_name: string | null;
  handle: string | null;
  primary_platform: Platform | null;
  follower_counts: Record<string, number>;
  city: City | null;
  sa_tax_number: string | null;
  is_vat_registered: boolean;
  vat_number: string | null;
  banking_details: {
    bank?: string; account_holder?: string; account_number?: string; branch_code?: string;
  } | null;
  tier: Tier;
  onboarding_completed_at: string | null;
  latest_tax_snapshot: import("./sa-tax").TaxSnapshot | null;
  contact_email: string | null;
  created_at: string;
  updated_at: string;
};

export type Brand = {
  id: string;
  user_id: string;
  name: string;
  contact_person: string | null;
  email: string | null;
  phone: string | null;
  vat_number: string | null;
  notes: string | null;
  created_at: string;
  updated_at: string;
};

export type Invoice = {
  id: string;
  user_id: string;
  invoice_number: string;
  brand_id: string;
  issue_date: string;
  due_date: string;
  status: InvoiceStatus;
  subtotal: number;
  vat_amount: number;
  total: number;
  currency: string;
  notes: string | null;
  paid_at: string | null;
  sent_at: string | null;
  pdf_url: string | null;
  created_at: string;
  updated_at: string;
  brands?: Brand;
  invoice_line_items?: LineItem[];
};

export type LineItem = {
  id: string;
  invoice_id: string;
  description: string;
  quantity: number;
  unit_price: number;
  usage_rights_period: string | null;
  position: number;
};

export type Expense = {
  id: string;
  user_id: string;
  amount: number;
  category: ExpenseCategory;
  description: string;
  expense_date: string;
  receipt_url: string | null;
  deductible_pct: number;
  notes: string | null;
  created_at: string;
};
