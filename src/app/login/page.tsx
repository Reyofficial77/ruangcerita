import { auth, signIn, signOut } from "@/auth";

export const metadata = { title: "Masuk", robots: { index: false } };

export default async function Page({ searchParams }: { searchParams: Promise<{ error?: string }> }) {
  const session = await auth();
  const user = session?.user;
  const { error } = await searchParams;

  return (
    <div className="mx-auto max-w-[400px] space-y-4 rounded-xl border border-border bg-surface p-6">
      <h1 className="text-2xl font-bold">{user ? "Akun kamu" : "Masuk"}</h1>
      {error && <p role="alert" className="text-danger">Gagal masuk. Silakan coba lagi.</p>}
      {user ? (
        <>
          <p className="break-words text-text-muted">Masuk sebagai {user.email}</p>
          <form action={async () => { "use server"; await signOut({ redirectTo: "/" }); }}>
            <button className="btn btn-secondary w-full">Keluar</button>
          </form>
        </>
      ) : (
        <>
          <p className="text-text-muted">
            Masuk agar riwayat ceritamu bisa dibuka di perangkat lain. Namamu tidak ditampilkan di cerita.
          </p>
          <form action={async () => { "use server"; await signIn("google", { redirectTo: "/profil" }); }}>
            <button className="btn btn-primary w-full">Lanjutkan dengan Google</button>
          </form>
        </>
      )}
    </div>
  );
}
