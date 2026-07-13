import { createClient } from "@/lib/supabase/server";
import { BrandsView } from "@/components/domain/brands-view";

export default async function BrandsPage() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  const { data: brands } = await supabase
    .from("brands")
    .select("*")
    .eq("user_id", user!.id)
    .order("name");
  return <BrandsView brands={brands ?? []} />;
}
