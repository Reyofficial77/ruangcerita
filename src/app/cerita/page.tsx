import Link from "next/link";
import ShareStoryButton from "@/components/ShareStoryButton";
import { categories, db } from "@/lib/db";

export const metadata = { title: "Cerita Publik" };

type Query = { kategori?: string; urut?: string; hal?: string };

function dateLabel(value: string | Date) {
  return new Intl.DateTimeFormat("id-ID", { day: "numeric", month: "short", year: "numeric" }).format(new Date(value));
}

export default async function Page({ searchParams }: { searchParams: Promise<Query> }) {
  const q = await searchParams;
  const k = categories.includes(q.kategori ?? "") ? q.kategori! : "";
  const top = q.urut === "didukung";
  const page = Math.max(1, Math.floor(Number(q.hal)) || 1);
  const sql = await db();
  const rows = await sql`
    SELECT s.id, s.title, s.content, s.category, s.created, a.n,
      (SELECT count(*) FROM supports p WHERE p.story = s.id) AS support
    FROM stories s JOIN actors a ON a.owner = s.owner
    WHERE NOT s.private AND (${k}::text = '' OR s.category = ${k})
    ORDER BY CASE WHEN ${top}::boolean THEN (SELECT count(*) FROM supports p WHERE p.story = s.id) ELSE 0 END DESC, s.id DESC
    LIMIT 11 OFFSET ${(page - 1) * 10}`;
  const url = (p: Query) => `/cerita?${new URLSearchParams({ kategori: k, urut: top ? "didukung" : "", ...p })}`;
  const chip = (on: boolean) => `rounded-full px-4 py-2 text-sm font-semibold transition-colors ${on ? "bg-accent text-on-accent" : "border border-border text-text-muted hover:bg-surface-muted"}`;

  return (
    <div className="mx-auto max-w-[680px]">
      <div className="mb-7 flex items-end justify-between gap-4">
        <div>
          <p className="mb-1 text-sm font-semibold text-accent">RUANG PUBLIK</p>
          <h1 className="text-3xl font-bold tracking-tight">Cerita</h1>
          <p className="mt-1 text-sm text-text-muted">Dengarkan, temani, dan saling menguatkan.</p>
        </div>
        <Link href="/tulis" className="btn btn-primary shrink-0">Tulis cerita</Link>
      </div>

      <div className="mb-5 rounded-2xl border border-border bg-surface p-4">
        <div className="flex items-center gap-3">
          <div className="grid h-10 w-10 shrink-0 place-items-center rounded-full bg-surface-muted text-sm font-bold text-accent" aria-hidden="true">RC</div>
          <div className="min-w-0 flex-1">
            <p className="font-semibold">Ada cerita yang ingin kamu bagikan?</p>
            <p className="text-sm text-text-muted">Ceritamu didengar tanpa harus menyebut nama.</p>
          </div>
          <Link href="/tulis" className="btn btn-secondary shrink-0">Mulai</Link>
        </div>
      </div>

      <div className="sticky top-16 z-[5] -mx-4 mb-4 border-y border-border bg-bg/95 px-4 py-3 backdrop-blur">
        <div className="flex gap-2 overflow-x-auto pb-2">
          <Link href={url({ urut: "" })} className={chip(!top)}>Terbaru</Link>
          <Link href={url({ urut: "didukung" })} className={chip(top)}>Paling didukung</Link>
          <span className="mx-1 w-px shrink-0 bg-border" />
          {[ "", ...categories ].map((c) => <Link key={c || "semua"} href={url({ kategori: c })} className={chip(c === k)}>{c || "Semua"}</Link>)}
        </div>
      </div>

      <div className="divide-y divide-border border-y border-border">
        {!rows.length && (
          <div className="py-14 text-center">
            <p className="text-lg font-semibold">Belum ada cerita di sini.</p>
            <p className="mt-1 text-sm text-text-muted">Jadilah orang pertama yang memulai percakapan.</p>
            <Link href="/tulis" className="btn btn-primary mt-4">Tulis cerita</Link>
          </div>
        )}
        {rows.slice(0, 10).map((s) => (
          <article key={s.id} className="group flex gap-3 py-5">
            <div className="flex w-10 shrink-0 flex-col items-center">
              <div className="grid h-10 w-10 place-items-center rounded-full bg-surface-muted text-xs font-bold text-accent" aria-hidden="true">RC</div>
              <div className="mt-2 w-px flex-1 bg-border group-last:hidden" />
            </div>
            <div className="min-w-0 flex-1">
              <div className="mb-1 flex flex-wrap items-center gap-x-2 gap-y-1 text-sm">
                <span className="font-semibold">@user{s.n}</span>
                <span className="text-text-muted">·</span>
                <time dateTime={new Date(s.created).toISOString()} className="text-text-muted">{dateLabel(s.created)}</time>
                <span className="text-text-muted">·</span>
                <span className="rounded-full bg-surface-muted px-2 py-0.5 text-xs text-text-muted">{s.category}</span>
              </div>
              <Link href={`/cerita/${s.id}`} className="block rounded-lg focus-visible:outline-offset-4">
                <h2 className="text-[17px] font-bold leading-snug group-hover:text-accent">{s.title}</h2>
                <p className="mt-1 whitespace-pre-wrap break-words font-serif text-[16px] leading-[1.75] text-text">{s.content.length > 420 ? `${s.content.slice(0, 420).trimEnd()}…` : s.content}</p>
                {s.content.length > 420 && <span className="mt-1 inline-block text-sm font-semibold text-accent">Baca selengkapnya</span>}
              </Link>
              <div className="mt-3 flex items-center gap-5 text-sm text-text-muted">
                <Link href={`/cerita/${s.id}`} className="inline-flex min-h-9 items-center gap-2 rounded-full px-2 hover:bg-surface-muted" aria-label={`${s.support} dukungan`}>
                  <span aria-hidden="true">♡</span><span>{s.support} dukungan</span>
                </Link>
                <Link href={`/cerita/${s.id}#komentar`} className="inline-flex min-h-9 items-center gap-2 rounded-full px-2 hover:bg-surface-muted">
                  <span aria-hidden="true">○</span><span>Tanggapi</span>
                </Link>
                <ShareStoryButton storyId={s.id} compact />
              </div>
            </div>
          </article>
        ))}
      </div>

      <div className="flex justify-between gap-3 py-5">
        {page > 1 ? <Link href={url({ hal: String(page - 1) })} className="btn btn-secondary">Sebelumnya</Link> : <span />}
        {rows.length > 10 && <Link href={url({ hal: String(page + 1) })} className="btn btn-secondary">Berikutnya</Link>}
      </div>
    </div>
  );
}
