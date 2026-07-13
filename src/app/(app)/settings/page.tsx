import { createClient } from "@/lib/supabase/server";
import { SettingsView } from "@/components/domain/settings-view";

export default async function SettingsPage({
  searchParams,
}: {
  searchParams: Promise<{ tab?: string }>;
}) {
  const { tab } = await searchParams;
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  const { data: profile } = await supabase
    .from("users_profile")
    .select("*")
    .eq("id", user!.id)
    .single();

  return <SettingsView profile={profile!} initialTab={tab ?? "profile"} appVersion="0.1.0" />;
}
