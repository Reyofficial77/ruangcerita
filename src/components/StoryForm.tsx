"use client";

import { useFormStatus } from "react-dom";
import { categories } from "@/lib/categories";
import { SelectField, TextArea, TextInput } from "@/components/ui/Field";

export const field = "min-h-11 w-full rounded-lg border border-border-control bg-surface px-3 py-2";

function Submit({ label }: { label: string }) {
  const { pending } = useFormStatus();
  return <button className="btn btn-primary disabled:opacity-50" disabled={pending}>{pending ? "Mengirim..." : label}</button>;
}

type Story = { id: number; title: string; content: string; category: string; private: boolean };

export default function StoryForm({ action, story, label }: { action: (f: FormData) => Promise<void>; story?: Story; label: string }) {
  return (
    <form action={action} className="space-y-5">
      {story && <input type="hidden" name="id" value={story.id} />}
      <TextInput label="Judul cerita" name="title" required maxLength={120} defaultValue={story?.title} hint="Buat judul yang singkat dan menggambarkan ceritamu." />
      <TextArea label="Cerita" name="content" required minLength={50} maxLength={5000} rows={10} defaultValue={story?.content} className="[&_textarea]:font-serif" hint="Tuliskan ceritamu dengan nyaman (50–5.000 karakter)." />
      <SelectField label="Kategori" name="category" defaultValue={story?.category ?? "hidup"}>
        {categories.map((c) => <option key={c} value={c}>{c}</option>)}
      </SelectField>
      <SelectField label="Siapa yang bisa membaca?" name="visibility" defaultValue={story?.private ? "private" : "public"}>
        <option value="public">Publik: semua orang</option>
        <option value="private">Privat: hanya kamu, di browser ini</option>
      </SelectField>
      <Submit label={label} />
    </form>
  );
}
