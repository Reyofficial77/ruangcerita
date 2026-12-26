import Link from "next/link";
import { auth } from "@/auth";
import { db, viewer } from "@/lib/db";

export const dynamic = "force-dynamic";
export const metadata = { title: "Profil", robots: { index: false, follow: false } };

type StoryRow = { id: number; title: string; private: boolean };

export default async function Page() {
  let isLoggedIn = false;
  let rows: StoryRow[] = [];
  let loadError = false;

  // Profil tetap bisa dibuka tanpa login. Kegagalan sesi/database ditangani
  // agar pengguna mendapat petunjuk, bukan halaman error umum.
  try {
    const session = await auth();
    isLoggedIn = Boolean(session?.user);
    const me = await viewer();
    if (me) {
      rows = (await (await db())`SELECT id, title, private FROM stories WHERE owner = ${me} ORDER BY id DESC`) as StoryRow[];
    }
  } catch (error) {
    console.error("[profil] Gagal memuat data profil:", error);
    loadError = true;
  }

  return (
    <div className="mx-auto max-w-[680px] space-y-4">
      <h1 className="text-2xl font-bold">Cerita Saya</h1>
      <p className="text-text-muted">
        {isLoggedIn
          ? "Daftar ini terhubung dengan akunmu dan bisa dibuka di perangkat lain."
          : "Daftar ini terikat pada browser ini. Masuk agar ceritamu bisa dibuka di perangkat lain."}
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
          {rows.map((story) => (
            <Link key={story.id} href={`/cerita/${story.id}`} className="block rounded-xl border border-border bg-surface p-4 hover:border-accent">
              {story.title} <span className="text-[13px] text-text-muted">({story.private ? "privat" : "publik"})</span>
            </Link>
          ))}
        </>
      )}
    </div>
  );
}
