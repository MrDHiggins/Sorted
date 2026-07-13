import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { taxYearBounds, currentTaxYear } from "@/lib/sa-tax";
import { renderInvoicePdf, renderAccountantPack } from "@/lib/pdf";

export async function GET(request: Request) {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return NextResponse.json({ error: "unauthorised" }, { status: 401 });

  const url = new URL(request.url);
  const type = url.searchParams.get("type");
  const year = url.searchParams.get("year") ?? currentTaxYear();
  const { start, end } = taxYearBounds(year);

  const [{ data: profile }, { data: invoices }, { data: expenses }, { data: calcs }] = await Promise.all([
    supabase.from("users_profile").select("*").eq("id", user.id).single(),
    supabase.from("invoices").select("*, brands(name), invoice_line_items(*)").eq("user_id", user.id).gte("issue_date", start).lte("issue_date", end).order("issue_date"),
    supabase.from("expenses").select("*").eq("user_id", user.id).gte("expense_date", start).lte("expense_date", end).order("expense_date"),
    supabase.from("tax_calculations").select("*").eq("user_id", user.id).eq("tax_year", year).order("created_at", { ascending: false }).limit(1),
  ]);

  if (type === "invoice-pdf") {
    const id = url.searchParams.get("id");
    const { data: invoice } = await supabase
      .from("invoices").select("*, brands(*), invoice_line_items(*)")
      .eq("id", id).eq("user_id", user.id).single();
    if (!invoice) return NextResponse.json({ error: "not found" }, { status: 404 });
    const pdf = await renderInvoicePdf(invoice, profile!);
    return new NextResponse(new Uint8Array(pdf), {
      headers: {
        "Content-Type": "application/pdf",
        "Content-Disposition": `attachment; filename="${invoice.invoice_number}.pdf"`,
      },
    });
  }

  if (type === "accountant-pack") {
    const pdf = await renderAccountantPack({
      profile: profile!,
      invoices: invoices ?? [],
      expenses: expenses ?? [],
      calculation: calcs?.[0] ?? null,
      taxYear: year,
    });
    return new NextResponse(new Uint8Array(pdf), {
      headers: {
        "Content-Type": "application/pdf",
        "Content-Disposition": `attachment; filename="sorted-accountant-pack-${year.replace("/", "-")}.pdf"`,
      },
    });
  }

  if (type === "json") {
    return new NextResponse(JSON.stringify({ profile, invoices, expenses, tax_calculations: calcs }, null, 2), {
      headers: {
        "Content-Type": "application/json",
        "Content-Disposition": `attachment; filename="sorted-export.json"`,
      },
    });
  }

  // Default: CSV — invoices then expenses, one file, accountant-readable.
  const esc = (v: unknown) => `"${String(v ?? "").replace(/"/g, '""')}"`;
  const lines: string[] = [];
  lines.push("SECTION,invoices");
  lines.push("invoice_number,brand,issue_date,due_date,status,subtotal,vat_amount,total,paid_at");
  for (const i of invoices ?? []) {
    lines.push([
      esc(i.invoice_number), esc((i.brands as { name?: string })?.name), esc(i.issue_date), esc(i.due_date),
      esc(i.status), i.subtotal, i.vat_amount, i.total, esc(i.paid_at ?? ""),
    ].join(","));
  }
  lines.push("");
  lines.push("SECTION,expenses");
  lines.push("expense_date,description,category,amount,deductible_pct");
  for (const e of expenses ?? []) {
    lines.push([esc(e.expense_date), esc(e.description), esc(e.category), e.amount, e.deductible_pct].join(","));
  }
  return new NextResponse(lines.join("\n"), {
    headers: {
      "Content-Type": "text/csv",
      "Content-Disposition": `attachment; filename="sorted-${year.replace("/", "-")}.csv"`,
    },
  });
}

/** POST /api/export?type=delete-account — POPIA deletion with 30-day recovery. */
export async function POST(request: Request) {
  const url = new URL(request.url);
  if (url.searchParams.get("type") !== "delete-account") {
    return NextResponse.json({ error: "unknown action" }, { status: 400 });
  }
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return NextResponse.json({ error: "unauthorised" }, { status: 401 });

  // Soft-delete: ban sign-in now; a scheduled job hard-deletes after 30 days.
  const { createServiceClient } = await import("@/lib/supabase/server");
  const service = createServiceClient();
  await service.auth.admin.updateUserById(user.id, { ban_duration: "720h" });
  await service.from("users_profile").update({
    latest_tax_snapshot: null,
  }).eq("id", user.id);
  await supabase.auth.signOut();
  return NextResponse.json({ ok: true });
}
