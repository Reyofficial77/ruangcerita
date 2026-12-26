import Link from "next/link";
import { auth } from "@/auth";
import { db, viewer } from "@/lib/db";
import Alert from "@/components/ui/Alert";

export const dynamic = "force-dynamic";
export const metadata = { title: "Profil", robots: { index: false, follow: false } };

type StoryRow = { id: number; title: string; private: boolean };

export default async function Page() {
  let isLoggedIn = false;
  let rows: StoryRow[] = [];
  let loadError = false;
  try {
    const session = await auth();
    isLoggedIn = Boolean(session?.user);
    const me = await viewer();
    if (me) rows = (await (await db())`SELECT id, title, private FROM stories WHERE owner = ${me} ORDER BY id DESC`) as StoryRow[];
  } catch (error) {
    console.error("[profil] Gagal memuat data profil:", error);
    loadError = true;
  }

  return (
    <div className="mx-auto max-w-[680px] space-y-5">
      <div><p className="eyebrow">RUANG PRIBADI</p><h1 className="mt-1 text-3xl font-bold tracking-tight">Cerita Saya</h1></div>
      <p className="text-text-muted">{isLoggedIn ? "Daftar ini terhubung dengan akunmu dan bisa dibuka di perangkat lain." : "Daftar ini terikat pada browser ini. Masuk agar ceritamu bisa dibuka di perangkat lain."}</p>
      {loadError ? (
        <Alert variant="error" title="Profil belum dapat dimuat.">Terjadi kendala saat membaca sesi atau daftar cerita. Coba muat ulang halaman. Ceritamu tidak dihapus.<div className="mt-3 flex flex-wrap gap-2"><Link href="/profil" className="btn btn-secondary">Coba lagi</Link><Link href="/login" className="btn btn-primary">Masuk dengan Google</Link></div></Alert>
      ) : (
        <>
          {!rows.length && <p className="rounded-xl border border-dashed border-border-control p-5 text-text-muted">Belum ada cerita. <Link href="/tulis" className="font-semibold text-accent underline">Tulis Cerita</Link></p>}
          {rows.map((story) => <Link key={story.id} href={`/cerita/${story.id}`} className="block rounded-xl border border-border bg-surface p-4 transition hover:border-accent hover:shadow-[var(--shadow-soft)]">{story.title} <span className="text-[13px] text-text-muted">({story.private ? "privat" : "publik"})</span></Link>)}
        </>
      )}
    </div>
  );
}
