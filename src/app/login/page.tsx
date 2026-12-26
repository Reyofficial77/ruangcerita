import { auth, signIn, signOut } from "@/auth";
import Alert from "@/components/ui/Alert";

export const metadata = { title: "Masuk", robots: { index: false } };

const authErrors: Record<string, string> = {
  AccessDenied: "Google menolak akses untuk akun ini. Periksa apakah akun sudah diizinkan pada OAuth consent screen.",
  OAuthAccountNotLinked: "Akun Google ini belum terhubung dengan akun yang digunakan sebelumnya.",
  OAuthCallbackError: "Google gagal menyelesaikan proses login. Periksa redirect URI dan konfigurasi OAuth di Google Cloud Console.",
  OAuthSignin: "Tidak dapat memulai login Google. Periksa GOOGLE_CLIENT_ID dan GOOGLE_CLIENT_SECRET di Vercel.",
  Configuration: "Konfigurasi autentikasi di server belum lengkap. Periksa variabel lingkungan Google OAuth dan AUTH_SECRET.",
};

function RuangCeritaMark() {
  return <svg aria-hidden="true" viewBox="0 0 40 40" fill="none" className="h-12 w-12 shrink-0"><rect x="1" y="1" width="38" height="38" rx="12" fill="var(--accent)" /><path d="M10 18.5a9.5 9.5 0 0 1 19 0c0 5.25-4.25 9.5-9.5 9.5-1.55 0-3.02-.37-4.31-1.03L10 29l1.14-4.57A9.45 9.45 0 0 1 10 18.5Z" stroke="var(--on-accent)" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" /><path d="M15.5 17.5h8M15.5 21.5h5" stroke="var(--on-accent)" strokeWidth="1.8" strokeLinecap="round" /></svg>;
}

function GoogleMark() {
  return <svg aria-hidden="true" viewBox="0 0 48 48" className="h-5 w-5 shrink-0">
    <path fill="#4285F4" d="M43.6 24.5c0-1.4-.1-2.8-.4-4.1H24v7.8h11a9.4 9.4 0 0 1-4.1 6.2v5.1h6.6c3.9-3.6 6.1-8.8 6.1-15Z"/>
    <path fill="#34A853" d="M24 44c5.5 0 10.1-1.8 13.5-4.9l-6.6-5.1c-1.8 1.2-4.1 2-6.9 2-5.3 0-9.8-3.6-11.4-8.4H5.8v5.3A20 20 0 0 0 24 44Z"/>
    <path fill="#FBBC05" d="M12.6 27.6a12 12 0 0 1 0-7.2v-5.3H5.8a20 20 0 0 0 0 17.8l6.8-5.3Z"/>
    <path fill="#EA4335" d="M24 11.9c3 0 5.7 1 7.8 3.1l5.9-5.9C34.1 5.7 29.5 4 24 4A20 20 0 0 0 5.8 15.1l6.8 5.3c1.6-4.8 6.1-8.5 11.4-8.5Z"/>
  </svg>;
}

export default async function Page({ searchParams }: { searchParams: Promise<{ error?: string }> }) {
  const session = await auth();
  const user = session?.user;
  const { error } = await searchParams;
  const errorMessage = error ? authErrors[error] ?? "Login gagal. Silakan coba lagi atau hubungi pengelola aplikasi." : "";

  return (
    <div className="mx-auto max-w-[440px] space-y-6 rounded-3xl border border-border bg-surface p-7 shadow-[var(--shadow-soft)] sm:p-9">
      <div className="flex flex-col items-center gap-3 text-center">
        <RuangCeritaMark />
        <div><p className="text-lg font-bold tracking-tight">RuangCerita</p><h1 className="mt-1 text-2xl font-bold">{user ? "Akun kamu" : "Selamat datang"}</h1></div>
      </div>
      {errorMessage && <Alert variant="error" title="Login belum berhasil" dismissible>{errorMessage}</Alert>}
      {user ? (
        <>
          <p className="break-words text-center text-text-muted">Masuk sebagai {user.email}</p>
          <form action={async () => { "use server"; await signOut({ redirectTo: "/" }); }}><button className="btn btn-secondary w-full">Keluar</button></form>
        </>
      ) : (
        <>
          <p className="text-center text-text-muted">Masuk agar riwayat ceritamu bisa dibuka di perangkat lain. Namamu tidak ditampilkan di cerita.</p>
          <form action={async () => { "use server"; await signIn("google", { redirectTo: "/profil" }); }}>
            <button className="btn btn-secondary w-full gap-3 border-border-control text-[15px]"><GoogleMark />Lanjutkan dengan Google</button>
          </form>
          <p className="text-center text-xs text-text-muted">Dengan masuk, kamu bisa mengelola cerita dan profil dari perangkat lain.</p>
        </>
      )}
    </div>
  );
}
