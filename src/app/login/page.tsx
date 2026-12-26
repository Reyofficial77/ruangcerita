import { auth, signIn, signOut } from "@/auth";

export const metadata = { title: "Masuk", robots: { index: false } };

const authErrors: Record<string, string> = {
  AccessDenied: "Google menolak akses untuk akun ini. Periksa apakah akun sudah diizinkan pada OAuth consent screen.",
  OAuthAccountNotLinked: "Akun Google ini belum terhubung dengan akun yang digunakan sebelumnya.",
  OAuthCallbackError: "Google gagal menyelesaikan proses login. Periksa redirect URI dan konfigurasi OAuth di Google Cloud Console.",
  OAuthSignin: "Tidak dapat memulai login Google. Periksa GOOGLE_CLIENT_ID dan GOOGLE_CLIENT_SECRET di Vercel.",
  Configuration: "Konfigurasi autentikasi di server belum lengkap. Periksa variabel lingkungan Google OAuth dan AUTH_SECRET.",
};

export default async function Page({ searchParams }: { searchParams: Promise<{ error?: string }> }) {
  const session = await auth();
  const user = session?.user;
  const { error } = await searchParams;
  const errorMessage = error ? authErrors[error] ?? "Login gagal. Silakan coba lagi atau hubungi pengelola aplikasi." : "";

  return (
    <div className="mx-auto max-w-[400px] space-y-4 rounded-xl border border-border bg-surface p-6">
      <h1 className="text-2xl font-bold">{user ? "Akun kamu" : "Masuk"}</h1>
      {errorMessage && <p role="alert" className="rounded-lg border border-danger/30 bg-surface-muted p-3 text-sm text-danger">{errorMessage}</p>}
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
