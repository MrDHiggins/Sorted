import { z } from "zod";

export const handleSchema = z
  .string()
  .min(3, "At least 3 characters")
  .max(30, "30 characters max")
  .regex(/^[a-z0-9_\.]+$/, "Lowercase letters, numbers, dots and underscores only");

export const profileSchema = z.object({
  creator_name: z.string().min(1, "We need a name for your invoices"),
  handle: handleSchema,
  primary_platform: z.enum(["instagram", "tiktok", "youtube", "other"]),
  follower_counts: z.object({
    instagram: z.coerce.number().int().min(0).default(0),
    tiktok: z.coerce.number().int().min(0).default(0),
    youtube: z.coerce.number().int().min(0).default(0),
  }),
  city: z.enum(["cape_town", "johannesburg", "durban", "pretoria", "other"]),
});

export const taxSetupSchema = z.object({
  sa_tax_number: z.string().max(20).optional().or(z.literal("")),
  is_vat_registered: z.coerce.boolean().default(false),
  vat_number: z.string().max(20).optional().or(z.literal("")),
  banking_details: z
    .object({
      bank: z.string().optional(),
      account_holder: z.string().optional(),
      account_number: z.string().optional(),
      branch_code: z.string().optional(),
    })
    .optional(),
});

export const brandSchema = z.object({
  name: z.string().min(1, "Every brand needs a name"),
  contact_person: z.string().optional().or(z.literal("")),
  email: z.string().email("That email doesn't look right").optional().or(z.literal("")),
  phone: z.string().optional().or(z.literal("")),
  vat_number: z.string().optional().or(z.literal("")),
  notes: z.string().optional().or(z.literal("")),
});

export const lineItemSchema = z.object({
  description: z.string().min(1, "What's this line for?"),
  quantity: z.coerce.number().int().min(1).default(1),
  unit_price: z.coerce.number().min(0, "Amounts can't be negative"),
  usage_rights_period: z.string().optional().or(z.literal("")),
});

export const invoiceSchema = z.object({
  brand_id: z.string().uuid("Pick a brand first"),
  invoice_number: z.string().min(1),
  issue_date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
  due_date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
  notes: z.string().optional().or(z.literal("")),
  line_items: z.array(lineItemSchema).min(1, "Add at least one deliverable"),
});

export const expenseSchema = z.object({
  amount: z.coerce.number().positive("Amount needs to be more than R0"),
  category: z.enum([
    "equipment", "software", "data_and_phone", "home_studio", "shoot_travel", "wardrobe", "other",
  ]),
  description: z.string().min(1, "A short description helps at year-end"),
  expense_date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
  deductible_pct: z.coerce.number().refine((v) => [0, 50, 100].includes(v), "0, 50 or 100"),
  notes: z.string().optional().or(z.literal("")),
});

export const waitlistSchema = z.object({
  email: z.string().email("That email doesn't look right"),
  name: z.string().optional().or(z.literal("")),
  platform: z.string().optional().or(z.literal("")),
  source: z.string().optional().or(z.literal("")),
});
