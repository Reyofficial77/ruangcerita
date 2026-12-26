import type { ReactNode } from "react";

export default function DropdownMenu({ label, children, align = "start" }: { label: string; children: ReactNode; align?: "start" | "end" }) {
  return <details className="group relative inline-block">
    <summary className="btn btn-secondary list-none cursor-pointer select-none [&::-webkit-details-marker]:hidden">
      {label}
      <svg aria-hidden="true" viewBox="0 0 20 20" fill="none" className="h-4 w-4 transition-transform group-open:rotate-180"><path d="m5 7.5 5 5 5-5" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" /></svg>
    </summary>
    <div className={`absolute top-[calc(100%+8px)] z-30 min-w-56 rounded-xl border border-border bg-surface p-2 shadow-[var(--shadow-soft)] ${align === "end" ? "right-0" : "left-0"}`}>
      {children}
    </div>
  </details>;
}

export function DropdownItem({ children, onClick, destructive = false }: { children: ReactNode; onClick?: () => void; destructive?: boolean }) {
  return <button type="button" onClick={onClick} className={`flex min-h-10 w-full items-center rounded-lg px-3 text-left text-sm font-medium transition-colors hover:bg-surface-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent ${destructive ? "text-danger" : "text-text"}`}>{children}</button>;
}
