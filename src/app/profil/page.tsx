import Link from "next/link";
import { auth } from "@/auth";
import { db, viewer } from "@/lib/db";

export const metadata = { title: "Profil", robots: { index: false, follow: false } };

export default async function Page() {
  const session = await auth();
  const me = await viewer();
  const rows = me
    ? await (await db())`SELECT id, title, private FROM stories WHERE owner = ${me} ORDER BY id DESC`
    : [];

  return (
    <div className="mx-auto max-w-[680px] space-y-4">
      <h1 className="text-2xl font-bold">Cerita Saya</h1>
      <p className="text-text-muted">
        {session?.user
          ? "Daftar ini terhubung dengan akunmu dan bisa dibuka di perangkat lain."
          : "Daftar ini terikat pada browser ini. Masuk di halaman Masuk agar bisa dibuka di perangkat lain."}
      </p>
      {!rows.length && <p>Belum ada cerita. <Link href="/tulis" className="text-accent underline">Tulis Cerita</Link></p>}
      {rows.map((s) => (
        <Link key={s.id} href={`/cerita/${s.id}`} className="block rounded-xl border border-border bg-surface p-4 hover:border-accent">
          {s.title} <span className="text-[13px] text-text-muted">({s.private ? "privat" : "publik"})</span>
        </Link>
      ))}
    </div>
  );
}
