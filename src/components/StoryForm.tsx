"use client";

import { useFormStatus } from "react-dom";
import { categories } from "@/lib/categories";

export const field = "min-h-11 w-full rounded-lg border border-border-control bg-surface px-3 py-2";

function Submit({ label }: { label: string }) {
  const { pending } = useFormStatus();
  return <button className="btn btn-primary disabled:opacity-50" disabled={pending}>{pending ? "Mengirim..." : label}</button>;
}

type Story = { id: number; title: string; content: string; category: string; private: boolean };

export default function StoryForm({ action, story, label }: { action: (f: FormData) => Promise<void>; story?: Story; label: string }) {
  return (
    <form action={action} className="space-y-4">
      {story && <input type="hidden" name="id" value={story.id} />}
      <label className="block">Judul
        <input name="title" required maxLength={120} defaultValue={story?.title} className={field} />
      </label>
      <label className="block">Cerita (50-5.000 karakter)
        <textarea name="content" required minLength={50} maxLength={5000} rows={10} defaultValue={story?.content} className={`${field} font-serif`} />
      </label>
      <label className="block">Kategori
        <select name="category" defaultValue={story?.category ?? "hidup"} className={`${field} capitalize`}>
          {categories.map((c) => <option key={c}>{c}</option>)}
        </select>
      </label>
      <label className="block">Siapa yang bisa membaca?
        <select name="visibility" defaultValue={story?.private ? "private" : "public"} className={field}>
          <option value="public">Publik: semua orang</option>
          <option value="private">Privat: hanya kamu, di browser ini</option>
        </select>
      </label>
      <Submit label={label} />
    </form>
  );
}
