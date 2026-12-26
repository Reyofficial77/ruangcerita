import { auth, signIn, signOut } from "@/auth";

export const metadata = { title: "Masuk", robots: { index: false } };

const authErrors: Record<string, string> = {
  AccessDenied: "Google menolak akses untuk akun ini. Periksa apakah akun sudah diizinkan pada OAuth consent screen.",
  OAuthAccountNotLinked: "Akun Google ini belum terhubung dengan akun yang digunakan sebelumnya.",
  OAuthCallbackError: "Google gagal menyelesaikan proses login. Periksa redirect URI dan konfigurasi OAuth di Google Cloud Console.",
  OAuthSignin: "Tidak dapat memulai login Google. Periksa GOOGLE_CLIENT_ID dan GOOGLE_CLIENT_SECRET di Vercel.",
  Configuration: "Konfigurasi autentikasi di server belum lengkap. Periksa variabel lingkungan Google OAuth dan AUTH_SECRET.",
};

function RuangCeritaMark() {
  return (
    <svg aria-hidden="true" viewBox="0 0 40 40" fill="none" className="h-12 w-12 shrink-0">
      <rect x="1" y="1" width="38" height="38" rx="12" fill="var(--accent)" />
      <path d="M10 18.5a9.5 9.5 0 0 1 19 0c0 5.25-4.25 9.5-9.5 9.5-1.55 0-3.02-.37-4.31-1.03L10 29l1.14-4.57A9.45 9.45 0 0 1 10 18.5Z" stroke="var(--on-accent)" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
      <path d="M15.5 17.5h8M15.5 21.5h5" stroke="var(--on-accent)" strokeWidth="1.8" strokeLinecap="round" />
    </svg>
  );
}

export default async function Page({ searchParams }: { searchParams: Promise<{ error?: string }> }) {
  const session = await auth();
  const user = session?.user;
  const { error } = await searchParams;
  const errorMessage = error ? authErrors[error] ?? "Login gagal. Silakan coba lagi atau hubungi pengelola aplikasi." : "";

  return (
    <div className="mx-auto max-w-[400px] space-y-5 rounded-2xl border border-border bg-surface p-6 sm:p-8">
      <div className="flex flex-col items-center gap-3 text-center">
        <RuangCeritaMark />
        <div>
          <p className="text-lg font-bold tracking-tight">RuangCerita</p>
          <h1 className="mt-1 text-2xl font-bold">{user ? "Akun kamu" : "Selamat datang"}</h1>
        </div>
      </div>
      {errorMessage && <p role="alert" className="rounded-lg border border-danger/30 bg-surface-muted p-3 text-sm text-danger">{errorMessage}</p>}
      {user ? (
        <>
          <p className="break-words text-center text-text-muted">Masuk sebagai {user.email}</p>
          <form action={async () => { "use server"; await signOut({ redirectTo: "/" }); }}>
            <button className="btn btn-secondary w-full">Keluar</button>
          </form>
        </>
      ) : (
        <>
          <p className="text-center text-text-muted">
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
