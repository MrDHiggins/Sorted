"use client";

import { Link2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { toast } from "@/components/ui/toaster";

export function CopyLinkButton({ url }: { url: string }) {
  return (
    <Button
      size="sm"
      onClick={async () => {
        await navigator.clipboard.writeText(url);
        toast("Link copied — send it to the brand.");
      }}
    >
      <Link2 size={14} strokeWidth={1.5} />
      Copy public link
    </Button>
  );
}
