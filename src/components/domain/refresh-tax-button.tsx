"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { RefreshCw } from "lucide-react";
import { Button } from "@/components/ui/button";
import { toast } from "@/components/ui/toaster";
import { createClient } from "@/lib/supabase/client";

/** Calls the calculate-tax edge function with the user's JWT. On-demand recalc. */
export function RefreshTaxButton() {
  const [busy, setBusy] = useState(false);
  const router = useRouter();

  async function refresh() {
    setBusy(true);
    const supabase = createClient();
    const { data: { session } } = await supabase.auth.getSession();
    const res = await fetch(
      `${process.env.NEXT_PUBLIC_SUPABASE_URL}/functions/v1/calculate-tax`,
      {
        method: "POST",
        headers: {
          Authorization: `Bearer ${session?.access_token}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({}),
      },
    ).catch(() => null);
    setBusy(false);
    if (!res?.ok) return toast("The refresh didn't go through. Try again in a moment.");
    toast("Estimate refreshed.");
    router.refresh();
  }

  return (
    <Button variant="ghost" size="sm" onClick={refresh} disabled={busy}>
      <RefreshCw size={14} strokeWidth={1.5} className={busy ? "animate-spin" : ""} />
      Refresh
    </Button>
  );
}
