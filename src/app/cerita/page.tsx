import Link from "next/link";
import { categories, db } from "@/lib/db";

export const metadata = { title: "Baca Cerita" };

type Query = { kategori?: string; urut?: string; hal?: string };

export default async function Page({ searchParams }: { searchParams: Promise<Query> }) {
  const q = await searchParams;
  const k = categories.includes(q.kategori ?? "") ? q.kategori! : "";
  const top = q.urut === "didukung";
  const page = Math.max(1, Math.floor(Number(q.hal)) || 1);
  const sql = await db();
  const rows = await sql`
    SELECT s.id, s.title, s.content, s.category, a.n, (SELECT count(*) FROM supports p WHERE p.story = s.id) AS support
    FROM stories s JOIN actors a ON a.owner = s.owner
    WHERE NOT s.private AND (${k}::text = '' OR s.category = ${k})
    ORDER BY CASE WHEN ${top}::boolean THEN (SELECT count(*) FROM supports p WHERE p.story = s.id) ELSE 0 END DESC, s.id DESC
    LIMIT 11 OFFSET ${(page - 1) * 10}`;
  const url = (p: Query) => `/cerita?${new URLSearchParams({ kategori: k, urut: top ? "didukung" : "", ...p })}`;
  const chip = (on: boolean) => `btn border capitalize ${on ? "border-accent text-accent" : "border-border"}`;

  return (
    <div className="mx-auto max-w-[680px] space-y-6">
      <h1 className="text-2xl font-bold">Baca Cerita</h1>
      <div className="flex flex-wrap gap-2">
        {["", ...categories].map((c) => <Link key={c} href={url({ kategori: c })} className={chip(c === k)}>{c || "semua"}</Link>)}
      </div>
      <div className="flex gap-2">
        <Link href={url({ urut: "" })} className={chip(!top)}>terbaru</Link>
        <Link href={url({ urut: "didukung" })} className={chip(top)}>paling didukung</Link>
      </div>
      {!rows.length && <p>Belum ada cerita di sini. <Link href="/tulis" className="text-accent underline">Tulis Cerita</Link></p>}
      {rows.slice(0, 10).map((s) => (
        <Link key={s.id} href={`/cerita/${s.id}`} className="block rounded-xl border border-border bg-surface p-4 hover:border-accent">
          <h2 className="font-semibold">{s.title}</h2>
          <p className="line-clamp-3 font-serif break-words">{s.content}</p>
          <p className="mt-2 text-[13px] text-text-muted">@user{s.n} · {s.category} · {s.support} dukungan</p>
        </Link>
      ))}
      <div className="flex gap-3">
        {page > 1 && <Link href={url({ hal: String(page - 1) })} className="btn btn-secondary">Sebelumnya</Link>}
        {rows.length > 10 && <Link href={url({ hal: String(page + 1) })} className="btn btn-secondary">Berikutnya</Link>}
      </div>
    </div>
  );
}
