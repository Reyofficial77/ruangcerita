"use client";
import { useState } from "react";
export default function ShareStoryButton({ storyId, compact = false }: { storyId: number; compact?: boolean }) {
  const [status, setStatus] = useState("");
  async function share() {
    const url = `${window.location.origin}/share/${String(storyId).padStart(6, "0")}`;
    try {
      if (navigator.share) { await navigator.share({ title: "Cerita di RuangCerita", text: "Baca cerita ini di RuangCerita.", url }); }
      else { await navigator.clipboard.writeText(url); setStatus("Tautan disalin"); }
    } catch (error) {
      if (error instanceof Error && error.name === "AbortError") return;
      try { await navigator.clipboard.writeText(url); setStatus("Tautan disalin"); }
      catch { setStatus("Tidak dapat membagikan tautan"); }
    }
    window.setTimeout(() => setStatus(""), 2400);
  }
  return <span className="inline-flex items-center gap-2">
    <button type="button" onClick={share} className="grid h-9 w-9 place-items-center rounded-full text-text-muted transition hover:bg-surface-muted hover:text-accent" aria-label="Bagikan cerita" title="Bagikan cerita">
      <svg aria-hidden="true" viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"><circle cx="18" cy="5" r="3"/><circle cx="6" cy="12" r="3"/><circle cx="18" cy="19" r="3"/><path d="m8.6 10.7 6.8-4.4M8.6 13.3l6.8 4.4"/></svg>
    </button>
    {status && <span role="status" aria-live="polite" className="text-xs text-text-muted">{status}</span>}
  </span>;
}
