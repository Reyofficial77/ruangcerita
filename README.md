# RuangCerita

Web app ruang aman bagi siapa saja untuk menulis dan berbagi cerita tentang masalah hidup, keluarga, atau ekonomi—secara publik (`/cerita`) atau privat, tanpa wajib login. Pengguna anonim otomatis mendapat identitas `@user{n}`, sementara pengguna terdaftar dan Admin memperoleh akses riwayat lintas perangkat, notifikasi in-app, serta moderasi dan balasan solusi resmi.

- **Spesifikasi Produk:** [PRD.md](./PRD.md)
- **Arsitektur Sistem:** [docs/ARCHITECTURE.md](./docs/ARCHITECTURE.md)
- **Rencana Pengembangan:** [docs/ROADMAP.md](./docs/ROADMAP.md)
- **Lisensi:** [MIT](./LICENSE)

## Fitur Utama (MVP / P0)

- Autentikasi opsional (Google OAuth & Email/Password) serta handle anonim `@user{n}` otomatis.
- Penulisan dan publikasi cerita dengan visibilitas **Publik** atau **Privat** serta kategori (`Hidup`, `Keluarga`, `Ekonomi`, `Lainnya`).
- Feed publik `/cerita` dengan filter kategori, urutan (`Terbaru` / `Paling Didukung`), dan paginasi.
- Detail cerita `/cerita/[id]` dengan reaksi dukungan, komentar, dan penanda `Solusi Admin`.
- Edit dan hapus cerita milik sendiri (via `authorId` atau `editToken` lokal untuk anonim).
- Sistem pelaporan konten (*report*) dan dashboard moderasi khusus Admin di `/admin`.
- Notifikasi in-app untuk komentar baru, balasan solusi Admin, dan perubahan status moderasi.

## Tech Stack

- **Frontend & API:** Next.js (App Router) + TypeScript
- **Styling:** Tailwind CSS
- **Autentikasi:** Auth.js / NextAuth v5 (Google OAuth & Credentials)
- **Database & ORM:** 3 instance Neon PostgreSQL terpisah (`AUTH_DB`, `CONTENT_DB`, `OPS_DB`) dengan Prisma / Drizzle ORM
- **Validasi:** Zod
- **Deployment:** Vercel

## Struktur Folder Awal

```text
ruangcerita/
├── docs/
│   ├── ARCHITECTURE.md
│   └── ROADMAP.md
├── prisma/ (atau db/)
│   ├── auth/
│   ├── content/
│   └── ops/
├── src/
│   ├── app/
│   │   ├── (public)/      # /, /cerita, /cerita/[id], /tulis
│   │   ├── (auth)/        # /login, /register
│   │   ├── profil/
│   │   ├── admin/
│   │   └── api/
│   ├── components/
│   └── lib/               # db clients, auth, validators, security
├── LICENSE
├── PRD.md
└── README.md
```

## Menjalankan Secara Lokal

> **Catatan:** Proyek ini saat ini masih berada pada tahap dokumentasi (PRD & arsitektur). Perintah berikut menjadi acuan saat implementasi Next.js selesai diinisialisasi.

1. **Instalasi dependensi:**
   ```bash
   npm install
   ```

2. **Konfigurasi variabel lingkungan (`.env.local`):**
   ```env
   AUTH_DATABASE_URL="postgresql://..."
   CONTENT_DATABASE_URL="postgresql://..."
   OPS_DATABASE_URL="postgresql://..."

   AUTH_SECRET="..."
   # Auth.js v5 (recommended)
   AUTH_GOOGLE_ID="..."
   AUTH_GOOGLE_SECRET="..."
   # Or keep the legacy names supported by this project
   GOOGLE_CLIENT_ID="..."
   GOOGLE_CLIENT_SECRET="..."
   ```

3. **Sinkronisasi skema 3 database:**
   ```bash
   # Jalankan migrasi / push untuk masing-masing database (AUTH_DB, CONTENT_DB, OPS_DB)
   npm run db:push
   ```

4. **Jalankan server development & build produksi:**
   ```bash
   npm run dev
   npm run build
   ```
