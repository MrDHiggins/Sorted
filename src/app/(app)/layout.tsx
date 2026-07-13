import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { AppShell } from "@/components/domain/app-shell";

export default async function AppLayout({ children }: { children: React.ReactNode }) {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect("/login");

  const { data: profile } = await supabase
    .from("users_profile")
    .select("creator_name, onboarding_completed_at")
    .eq("id", user.id)
    .single();

  return (
    <AppShell
      creatorName={profile?.creator_name ?? "there"}
      onboardingComplete={Boolean(profile?.onboarding_completed_at)}
    >
      {children}
    </AppShell>
  );
}
