"use client";

import { useEffect, useState } from "react";
import type { ToastType } from "@/lib/toast";

type ToastMessage = { message: string; type: ToastType };

export function ToastViewport() {
  const [toast, setToast] = useState<ToastMessage | null>(null);

  useEffect(() => {
    let timeout: ReturnType<typeof setTimeout> | undefined;
    function handleToast(event: Event) {
      const detail = (event as CustomEvent<ToastMessage>).detail;
      if (!detail?.message) return;
      setToast(detail);
      if (timeout) clearTimeout(timeout);
      timeout = setTimeout(() => setToast(null), 3500);
    }
    window.addEventListener("caresync:toast", handleToast);
    return () => {
      window.removeEventListener("caresync:toast", handleToast);
      if (timeout) clearTimeout(timeout);
    };
  }, []);

  if (!toast) return null;
  return <div aria-live={toast.type === "error" ? "assertive" : "polite"} className={`fixed bottom-5 right-5 z-[100] max-w-sm rounded-xl border bg-card px-4 py-3 text-sm font-medium text-foreground shadow-lg ${toast.type === "error" ? "border-destructive/40" : "border-emerald-500/30"}`} role={toast.type === "error" ? "alert" : "status"}>{toast.message}</div>;
}
