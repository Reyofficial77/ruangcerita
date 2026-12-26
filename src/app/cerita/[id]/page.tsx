import type { Metadata } from "next";
import { notFound } from "next/navigation";
import Link from "next/link";
import StoryForm from "@/components/StoryForm";
import ShareStoryButton from "@/components/ShareStoryButton";
import { addComment, deleteStory, reportStory, toggleSupport, updateStory } from "@/lib/actions";
import { db, viewer } from "@/lib/db";

const field = "min-h-11 w-full rounded-lg border border-border-control bg-surface px-3 py-2";
type Props = { params: Promise<{ id: string }>; searchParams: Promise<{ dilaporkan?: string }> };

async function getStoryId(params: Props["params"]) {
  const id = Number((await params).id);
  return Number.isInteger(id) && id > 0 && id <= 2147483647 ? id : null;
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const id = await getStoryId(params);
  if (!id) return { title: "Cerita tidak ditemukan", robots: { index: false, follow: false } };
  const sql = await db();
  const [s] = await sql`SELECT title, content, category, private FROM stories WHERE id = ${id}`;
  if (!s) return { title: "Cerita tidak ditemukan", robots: { index: false, follow: false } };
  if (s.private) return { title: "Cerita privat", robots: { index: false, follow: false } };
  const description = String(s.content).replace(/\s+/g, " ").slice(0, 160);
  return {
    title: s.title,
    description,
    openGraph: { type: "article", title: s.title, description, siteName: "RuangCerita" },
    twitter: { card: "summary", title: s.title, description },
  };
}

export default async function Page({ params, searchParams }: Props) {
  const id = await getStoryId(params);
  if (!id) notFound();
  const me = await viewer();
  const sql = await db();
  const [s] = await sql`SELECT s.*, a.n FROM stories s JOIN actors a ON a.owner = s.owner
    WHERE s.id = ${id} AND (NOT s.private OR s.owner = ${me})`;
  if (!s) notFound();
  const comments = await sql`SELECT c.id, c.content, a.n FROM comments c JOIN actors a ON a.owner = c.owner WHERE c.story = ${id} ORDER BY c.id`;
  const [{ total, mine }] = await sql`SELECT count(*) AS total, count(*) FILTER (WHERE owner = ${me}) AS mine FROM supports WHERE story = ${id}`;
  const hidden = <input type="hidden" name="id" value={id} />;
  const story = { id, title: s.title, content: s.content, category: s.category, private: s.private };

  return (
    <article className="mx-auto max-w-[680px] break-words">
      <div className="mb-5 flex items-center justify-between gap-3">
        <Link href="/cerita" className="text-sm font-semibold text-text-muted hover:text-accent">← Kembali ke Cerita</Link>
        {!s.private && <ShareStoryButton storyId={id} />}
      </div>
      <div className="mb-4 flex items-center gap-3 text-sm text-text-muted">
        <span className="grid h-10 w-10 place-items-center rounded-full bg-surface-muted text-xs font-bold text-accent" aria-hidden="true">RC</span>
        <div>
          <p className="font-semibold text-text">@user{s.n}</p>
          <p>{s.category} · {s.private ? "Privat" : "Publik"}</p>
        </div>
      </div>
      <h1 className="text-2xl font-bold leading-tight tracking-tight">{s.title}</h1>
      <p className="mt-5 whitespace-pre-wrap font-serif text-[18px] leading-[1.85]">{s.content}</p>
      <div className="my-6 flex flex-wrap items-center gap-3 border-y border-border py-3">
        <form action={toggleSupport}>
          {hidden}
          <button className={`btn btn-secondary ${Number(mine) ? "border-accent text-accent" : ""}`} aria-pressed={Number(mine) > 0}>
            ♡ Dukung · {total}
          </button>
        </form>
        {!s.private && <ShareStoryButton storyId={id} />}
      </div>

      {s.owner === me && (
        <div className="mb-8 space-y-3">
          <details>
            <summary className="btn btn-secondary">Ubah cerita</summary>
            <div className="mt-4"><StoryForm action={updateStory} story={story} label="Simpan" /></div>
          </details>
          <details>
            <summary className="btn text-danger">Hapus cerita</summary>
            <form action={deleteStory} className="mt-2">{hidden}<button className="btn border border-danger text-danger">Ya, hapus permanen</button></form>
          </details>
        </div>
      )}

      <section id="komentar" className="mt-8 space-y-4 border-t border-border pt-6">
        <h2 className="text-xl font-semibold">Tanggapan</h2>
        {!comments.length && <p className="text-text-muted">Belum ada tanggapan. Kamu bisa menjadi yang pertama hadir.</p>}
        {comments.map((c) => (
          <div key={c.id} className="flex gap-3 border-b border-border pb-4">
            <div className="grid h-9 w-9 shrink-0 place-items-center rounded-full bg-surface-muted text-xs font-bold text-accent" aria-hidden="true">RC</div>
            <div className="min-w-0">
              <p className="text-sm font-semibold">@user{c.n}</p>
              <p className="whitespace-pre-wrap font-serif">{c.content}</p>
            </div>
          </div>
        ))}
        <form action={addComment} className="space-y-2" key={comments.length}>
          {hidden}
          <label className="block">Tulis tanggapan
            <textarea name="content" required maxLength={1500} rows={3} className={field} />
          </label>
          <button className="btn btn-primary">Kirim tanggapan</button>
        </form>
      </section>

      {(await searchParams).dilaporkan ? (
        <p role="status" className="mt-6 text-success">Laporan terkirim.</p>
      ) : (
        <details className="mt-8">
          <summary className="btn text-text-muted">Laporkan cerita</summary>
          <form action={reportStory} className="mt-2 space-y-2">
            {hidden}
            <select name="reason" aria-label="Alasan" className={field}>
              {["Ujaran Kebencian", "Ancaman/Bahaya Diri", "Spam", "Lainnya"].map((r) => <option key={r}>{r}</option>)}
            </select>
            <button className="btn btn-secondary">Kirim Laporan</button>
          </form>
        </details>
      )}
    </article>
  );
}
