"use client";

import { useState } from "react";

export default function ShareStoryButton({ storyId, compact = false }: { storyId: number; compact?: boolean }) {
  const [status, setStatus] = useState("");

  async function share() {
    const url = `${window.location.origin}/cerita/${storyId}`;
    const title = "Cerita di RuangCerita";
    try {
      if (navigator.share) {
        await navigator.share({ title, text: "Baca cerita ini di RuangCerita.", url });
        setStatus("Tautan siap dibagikan");
      } else {
        await navigator.clipboard.writeText(url);
        setStatus("Tautan disalin");
      }
    } catch (error) {
      if (error instanceof Error && error.name === "AbortError") return;
      try {
        await navigator.clipboard.writeText(url);
        setStatus("Tautan disalin");
      } catch {
        setStatus("Tidak dapat membagikan tautan");
      }
    }
    window.setTimeout(() => setStatus(""), 2400);
  }

  return (
    <span className="inline-flex items-center gap-2">
      <button type="button" onClick={share} className="btn min-h-9 gap-2 px-3 text-text-muted hover:bg-surface-muted" aria-label="Bagikan cerita">
        <svg aria-hidden="true" viewBox="0 0 24 24" className="h-[18px] w-[18px]" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round">
          <path d="M12 16V3m0 0L7.5 7.5M12 3l4.5 4.5" />
          <path d="M5 12v7a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2v-7" />
        </svg>
        {!compact && <span>Bagikan</span>}
      </button>
      {status && <span role="status" aria-live="polite" className="text-xs text-text-muted">{status}</span>}
    </span>
  );
}
