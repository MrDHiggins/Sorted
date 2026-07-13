"use client";

import { cn } from "@/lib/cn";
import { X } from "lucide-react";
import { useEffect, useRef } from "react";

export function Dialog({
  open,
  onClose,
  title,
  children,
  className,
}: {
  open: boolean;
  onClose: () => void;
  title: string;
  children: React.ReactNode;
  className?: string;
}) {
  const ref = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    if (open && !el.open) el.showModal();
    if (!open && el.open) el.close();
  }, [open]);

  return (
    <dialog
      ref={ref}
      onClose={onClose}
      onClick={(e) => e.target === ref.current && onClose()}
      className={cn(
        "m-auto w-full max-w-lg rounded-2xl border border-line bg-paper p-0",
        "backdrop:bg-ink/40 open:animate-in",
        className,
      )}
    >
      <div className="flex items-center justify-between border-b border-line px-6 py-4">
        <h2 className="font-[family-name:var(--font-display)] text-xl font-semibold text-ink">
          {title}
        </h2>
        <button
          onClick={onClose}
          aria-label="Close"
          className="rounded-lg p-1.5 text-ink-2 hover:bg-tint"
        >
          <X size={18} strokeWidth={1.5} />
        </button>
      </div>
      <div className="p-6">{children}</div>
    </dialog>
  );
}
