"use client";

import { useState } from "react";
import { useFormStatus } from "react-dom";
import { categories } from "@/lib/categories";

const field = "mt-2 min-h-12 w-full rounded-2xl border border-transparent bg-surface-muted px-4 py-3 text-[15px] text-text shadow-sm transition placeholder:text-text-muted/70 hover:bg-surface-muted/80 focus:border-transparent focus:outline-none focus:ring-0 focus-visible:border-transparent focus-visible:outline-none focus-visible:ring-0";
function Submit({ label }: { label: string }) {
  const { pending } = useFormStatus();
  return <button className="btn btn-primary min-h-12 rounded-full px-7 shadow-sm disabled:opacity-50" disabled={pending}>{pending ? "Mengirim..." : label}</button>;
}
type Story = { id: number; title: string; content: string; category: string; private: boolean };

export default function StoryForm({ action, story, label }: { action: (f: FormData) => Promise<void>; story?: Story; label: string }) {
  const [category, setCategory] = useState(story?.category ?? "hidup");
  const [menuOpen, setMenuOpen] = useState(false);
  const [visibility, setVisibility] = useState(story?.private ? "private" : "public");
  const presets = Array.from(new Set([...categories, category].filter(Boolean)));
  return (
    <form action={action} className="space-y-7">
      {story && <input type="hidden" name="id" value={story.id} />}
      <div>
        <label htmlFor="story-title" className="mb-2 block text-sm font-semibold">Judul cerita</label>
        <input id="story-title" name="title" required maxLength={120} defaultValue={story?.title} placeholder="Apa yang ingin kamu ceritakan?" className={field} />
      </div>
      <div>
        <label htmlFor="story-content" className="mb-2 block text-sm font-semibold">Ceritakan semuanya</label>
        <textarea id="story-content" name="content" required rows={13} defaultValue={story?.content} placeholder="Mulai dari mana pun yang terasa nyaman. Tidak perlu terburu-buru..." className={`${field} min-h-[280px] resize-y font-serif text-base leading-[1.85]`} />
        <p className="mt-2 text-xs text-text-muted">Tidak ada batas jumlah kata. Tulis sepanjang yang kamu butuhkan.</p>
      </div>
      <div className="relative">
        <label htmlFor="story-category" className="mb-2 block text-sm font-semibold">Kategori cerita</label>
        <div className="relative">
          <input id="story-category" name="category" required maxLength={40} value={category} onChange={(e) => setCategory(e.target.value)} onFocus={() => setMenuOpen(true)} onBlur={() => window.setTimeout(() => setMenuOpen(false), 120)} placeholder="Pilih atau tulis kategori sendiri" autoComplete="off" className={`${field} pr-12`} />
          <button type="button" aria-label="Tampilkan kategori" aria-expanded={menuOpen} onMouseDown={(e) => e.preventDefault()} onClick={() => setMenuOpen((v) => !v)} className="absolute right-2 top-1/2 grid h-9 w-9 -translate-y-1/2 place-items-center rounded-full text-text-muted transition hover:bg-surface hover:text-accent"><span className={`transition-transform ${menuOpen ? "rotate-180" : ""}`}>⌄</span></button>
        </div>
        {menuOpen && <div className="absolute z-20 mt-2 max-h-56 w-full overflow-y-auto rounded-2xl border border-border bg-surface p-2 shadow-xl">
          <p className="px-3 py-2 text-xs font-semibold uppercase tracking-wide text-text-muted">Kategori tersedia</p>
          {presets.map((item) => <button key={item} type="button" onMouseDown={(e) => e.preventDefault()} onClick={() => { setCategory(item); setMenuOpen(false); }} className={`block w-full rounded-xl px-3 py-2.5 text-left text-sm capitalize transition hover:bg-surface-muted ${category === item ? "bg-surface-muted font-semibold text-accent" : "text-text"}`}>{item}</button>)}
          <p className="px-3 py-2 text-xs text-text-muted">Ketik nama kategori baru langsung di kolom.</p>
        </div>}
      </div>
      <div>
        <p className="mb-3 text-sm font-semibold">Siapa yang bisa membaca?</p>
        <div className="grid gap-3 sm:grid-cols-2">
          <button type="button" onClick={() => setVisibility("public")} className={`rounded-2xl p-4 text-left transition ${visibility === "public" ? "bg-accent/10 ring-2 ring-accent" : "bg-surface-muted hover:bg-surface-muted/80"}`}>
            <span className="mb-2 block text-xl" aria-hidden="true">🌍</span><span className="block font-semibold">Publik</span><span className="mt-1 block text-xs text-text-muted">Bisa dibaca dan dibagikan siapa saja.</span>
          </button>
          <button type="button" onClick={() => setVisibility("private")} className={`rounded-2xl p-4 text-left transition ${visibility === "private" ? "bg-accent/10 ring-2 ring-accent" : "bg-surface-muted hover:bg-surface-muted/80"}`}>
            <span className="mb-2 block text-xl" aria-hidden="true">🔒</span><span className="block font-semibold">Privat</span><span className="mt-1 block text-xs text-text-muted">Hanya kamu yang bisa melihatnya.</span>
          </button>
        </div>
        <input type="hidden" name="visibility" value={visibility} />
      </div>
      <div className="flex flex-wrap items-center justify-between gap-3 border-t border-border pt-5">
        <p className="max-w-xs text-xs text-text-muted">Bagikan hanya hal yang membuatmu nyaman. Hindari informasi pribadi.</p>
        <Submit label={label} />
      </div>
    </form>
  );
}
