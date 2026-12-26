import Link from "next/link";
import { auth } from "@/auth";
import { db, viewer } from "@/lib/db";

export const metadata = { title: "Profil", robots: { index: false, follow: false } };

type StoryRow = { id: number; title: string; private: boolean };

export default async function Page() {
  let session: Awaited<ReturnType<typeof auth>> = null;
  let rows: StoryRow[] = [];
  let loadError = false;

  // Halaman profil tetap bisa dibuka tanpa sesi login. Jika sesi atau database
  // bermasalah, tampilkan fallback yang jelas alih-alih melempar error ke Next.js.
  try {
    session = await auth();
    const me = await viewer();
    if (me) rows = await (await db())`SELECT id, title, private FROM stories WHERE owner = ${me} ORDER BY id DESC`;
  } catch (error) {
    console.error("[profil] Gagal memuat data profil:", error);
    loadError = true;
  }

  return (
    <div className="mx-auto max-w-[680px] space-y-4">
      <h1 className="text-2xl font-bold">Cerita Saya</h1>
      <p className="text-text-muted">
        {session?.user
          ? "Daftar ini terhubung dengan akunmu dan bisa dibuka di perangkat lain."
          : "Daftar ini terikat pada browser ini. Masuk di halaman Masuk agar bisa dibuka di perangkat lain."}
      </p>
      {loadError ? (
        <div role="alert" className="space-y-3 rounded-xl border border-danger/30 bg-surface p-4">
          <p className="font-semibold">Profil belum dapat dimuat.</p>
          <p className="text-sm text-text-muted">Terjadi kendala saat membaca sesi atau daftar cerita. Coba muat ulang halaman. Ceritamu tidak dihapus.</p>
          <div className="flex flex-wrap gap-2">
            <Link href="/profil" className="btn btn-secondary">Coba lagi</Link>
            <Link href="/login" className="btn btn-primary">Masuk dengan Google</Link>
          </div>
        </div>
      ) : (
        <>
          {!rows.length && <p>Belum ada cerita. <Link href="/tulis" className="text-accent underline">Tulis Cerita</Link></p>}
          {rows.map((s) => (
            <Link key={s.id} href={`/cerita/${s.id}`} className="block rounded-xl border border-border bg-surface p-4 hover:border-accent">
              {s.title} <span className="text-[13px] text-text-muted">({s.private ? "privat" : "publik"})</span>
            </Link>
          ))}
        </>
      )}
    </div>
  );
}
