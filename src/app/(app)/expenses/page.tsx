import { createClient } from "@/lib/supabase/server";
import { ExpensesView } from "@/components/domain/expenses-view";
import { todayISO } from "@/lib/format";

export default async function ExpensesPage({
  searchParams,
}: {
  searchParams: Promise<{ filter?: string }>;
}) {
  const { filter } = await searchParams;
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();

  let query = supabase
    .from("expenses")
    .select("*")
    .eq("user_id", user!.id)
    .order("expense_date", { ascending: false });
  if (filter === "this-month") query = query.gte("expense_date", todayISO().slice(0, 8) + "01");

  const { data: expenses } = await query;
  return <ExpensesView expenses={expenses ?? []} />;
}
