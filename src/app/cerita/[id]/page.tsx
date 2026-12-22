import { notFound } from "next/navigation";
import StoryForm, { field } from "@/components/StoryForm";
import { addComment, deleteStory, reportStory, toggleSupport, updateStory } from "@/lib/actions";
import { db, viewer } from "@/lib/db";

export const metadata = { title: "Cerita", robots: { index: false } };

type Props = { params: Promise<{ id: string }>; searchParams: Promise<{ dilaporkan?: string }> };

export default async function Page({ params, searchParams }: Props) {
  const id = Number((await params).id);
  if (!Number.isInteger(id) || id < 1 || id > 2147483647) notFound();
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
    <article className="mx-auto max-w-[680px] space-y-6 break-words">
      <h1 className="text-2xl font-bold">{s.title}</h1>
      <p className="text-[13px] text-text-muted">@user{s.n} · {s.category} · {s.private ? "privat" : "publik"}</p>
      <p className="whitespace-pre-wrap font-serif text-[17px] leading-[1.8]">{s.content}</p>
      <form action={toggleSupport}>
        {hidden}
        <button className={`btn btn-secondary ${Number(mine) ? "border-accent text-accent" : ""}`} aria-pressed={Number(mine) > 0}>
          Dukung · {total}
        </button>
      </form>

      {s.owner === me && (
        <div className="space-y-3">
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

      <section className="space-y-3">
        <h2 className="text-xl font-semibold">Komentar</h2>
        {!comments.length && <p className="text-text-muted">Belum ada komentar.</p>}
        {comments.map((c) => (
          <div key={c.id} className="rounded-xl border border-border bg-surface p-4">
            <p className="text-[13px] text-text-muted">@user{c.n}</p>
            <p className="whitespace-pre-wrap font-serif">{c.content}</p>
          </div>
        ))}
        <form action={addComment} className="space-y-2" key={comments.length}>
          {hidden}
          <label className="block">Komentar
            <textarea name="content" required maxLength={1500} rows={3} className={field} />
          </label>
          <button className="btn btn-primary">Kirim Komentar</button>
        </form>
      </section>

      {(await searchParams).dilaporkan ? (
        <p role="status" className="text-success">Laporan terkirim.</p>
      ) : (
        <details>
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
