"use client";

import { createContext, useCallback, useContext, useState } from "react";

type Toast = { id: number; message: string };
type ToastFn = (message: string) => void;

const ToastContext = createContext<ToastFn>(() => {});
let externalToast: ToastFn = () => {};

/** Usable from anywhere (client): toast("Sent to Woolworths.") */
export function toast(message: string) {
  externalToast(message);
}
export function useToast() {
  return useContext(ToastContext);
}

export function Toaster() {
  const [toasts, setToasts] = useState<Toast[]>([]);

  const push = useCallback((message: string) => {
    const id = Date.now();
    setToasts((t) => [...t, { id, message }]);
    setTimeout(() => setToasts((t) => t.filter((x) => x.id !== id)), 3500);
  }, []);

  externalToast = push;

  return (
    <ToastContext.Provider value={push}>
      <div
        aria-live="polite"
        className="fixed bottom-5 left-1/2 z-[100] flex -translate-x-1/2 flex-col items-center gap-2"
      >
        {toasts.map((t) => (
          <div
            key={t.id}
            className="rounded-xl bg-green-deep px-4 py-2.5 text-sm text-white shadow-lg"
          >
            {/* the brass dot: Sorted's mark of "done" */}
            <span className="mr-2 inline-block h-1.5 w-1.5 rounded-full bg-gold align-middle" />
            {t.message}
          </div>
        ))}
      </div>
    </ToastContext.Provider>
  );
}
