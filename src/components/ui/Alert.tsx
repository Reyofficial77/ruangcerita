"use client";

import { useState, type ReactNode } from "react";

type Variant = "info" | "success" | "warning" | "error";
const styles: Record<Variant, string> = {
  info: "border-border bg-surface-muted text-text",
  success: "border-success/30 bg-success/10 text-success",
  warning: "border-accent/30 bg-accent/10 text-accent",
  error: "border-danger/30 bg-danger/10 text-danger",
};
const icons: Record<Variant, string> = { info: "i", success: "✓", warning: "!", error: "!" };

export default function Alert({ variant = "info", title, children, dismissible = false, className = "" }: { variant?: Variant; title?: string; children: ReactNode; dismissible?: boolean; className?: string }) {
  const [visible, setVisible] = useState(true);
  if (!visible) return null;
  return <div role={variant === "error" ? "alert" : "status"} aria-live={variant === "error" ? "assertive" : "polite"} className={`flex gap-3 rounded-xl border p-4 text-sm ${styles[variant]} ${className}`}>
    <span aria-hidden="true" className="grid h-6 w-6 shrink-0 place-items-center rounded-full border border-current/30 text-xs font-bold">{icons[variant]}</span>
    <div className="min-w-0 flex-1">{title && <p className="mb-1 font-semibold">{title}</p>}{children}</div>
    {dismissible && <button type="button" onClick={() => setVisible(false)} aria-label="Tutup notifikasi" className="grid h-7 w-7 shrink-0 place-items-center rounded-lg text-base opacity-70 hover:bg-black/5 hover:opacity-100">×</button>}
  </div>;
}
