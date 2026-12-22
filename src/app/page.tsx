import Link from "next/link";

const categories = [
  { slug: "hidup", name: "Hidup", text: "Beban sehari-hari, pilihan sulit, dan rasa lelah." },
  { slug: "keluarga", name: "Keluarga", text: "Hubungan di rumah yang ingin kamu ceritakan." },
  { slug: "ekonomi", name: "Ekonomi", text: "Pekerjaan, kebutuhan, dan tekanan keuangan." },
  { slug: "lainnya", name: "Lainnya", text: "Apa pun yang belum punya tempat." },
];

export default function Home() {
  return (
    <div className="space-y-16 lg:space-y-24">
      <section className="max-w-[640px]">
        <h1 className="text-[32px] font-bold leading-tight lg:text-[44px]">
          Ceritakan yang berat, tanpa harus menyebut nama.
        </h1>
        <p className="mt-4 text-text-muted">
          Tulis tentang hidup, keluarga, atau ekonomi. Kamu yang memilih: publik atau privat.
        </p>
        <div className="mt-8 flex flex-wrap gap-3">
          <Link href="/tulis" className="btn btn-primary">Tulis Cerita</Link>
          <Link href="/cerita" className="btn btn-secondary">Baca Cerita</Link>
        </div>
      </section>

      <section>
        <h2 className="text-2xl font-bold lg:text-[30px]">Pilih topik</h2>
        <ul className="mt-6 border-t border-border">
          {categories.map((c) => (
            <li key={c.slug} className="border-b border-border">
              <Link
                href={`/cerita?kategori=${c.slug}`}
                className="grid gap-1 py-4 hover:bg-surface-muted md:grid-cols-[200px_1fr]"
              >
                <span className="font-semibold">{c.name}</span>
                <span className="text-text-muted">{c.text}</span>
              </Link>
            </li>
          ))}
        </ul>
      </section>

      <section className="grid gap-8 md:grid-cols-2">
        <div>
          <h3 className="text-xl font-semibold">Tanpa akun</h3>
          <p className="mt-2 text-text-muted">
            Kamu mendapat nama anonim seperti @user12. Cerita bisa diubah atau dihapus dari browser yang sama.
          </p>
        </div>
        <div>
          <h3 className="text-xl font-semibold">Publik atau privat</h3>
          <p className="mt-2 text-text-muted">
            Cerita publik tampil di halaman Baca Cerita. Cerita privat hanya bisa kamu buka.
          </p>
        </div>
      </section>
    </div>
  );
}
