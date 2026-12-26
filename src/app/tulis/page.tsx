import StoryForm from "@/components/StoryForm";
import { createStory } from "@/lib/actions";
import Link from "next/link";

export const metadata = { title: "Tulis Cerita" };
export default function Page() {
  return (
    <main className="mx-auto max-w-[760px]">
      <Link href="/cerita" className="mb-6 inline-flex items-center gap-2 text-sm font-medium text-text-muted transition hover:text-accent">← Kembali ke cerita</Link>
      <section className="overflow-hidden rounded-[28px] border border-border bg-surface shadow-sm">
        <div className="relative overflow-hidden bg-surface-muted px-6 py-8 sm:px-9 sm:py-10">
          <div className="pointer-events-none absolute -right-10 -top-16 h-56 w-56 rounded-full bg-accent/10 blur-2xl" />
          <p className="relative text-xs font-bold uppercase tracking-[0.2em] text-accent">RUANGCERITA · RUANG AMANMU</p>
          <h1 className="relative mt-3 max-w-xl text-3xl font-bold leading-tight tracking-tight sm:text-4xl">Setiap cerita layak untuk didengar.</h1>
          <p className="relative mt-3 max-w-lg text-sm leading-6 text-text-muted">Tulis dengan caramu sendiri. Panjang atau pendek, semuanya punya tempat di sini.</p>
        </div>
        <div className="p-6 sm:p-9">
          <StoryForm action={createStory} label="Terbitkan cerita" />
        </div>
      </section>
    </main>
  );
}
