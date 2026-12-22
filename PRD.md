# PRD — RuangCerita

## 1. Ringkasan & Tujuan
- **Produk:** RuangCerita adalah web app bagi siapa saja untuk menulis dan berbagi cerita secara bebas tentang masalah hidup, keluarga, atau ekonomi—dengan opsi tampil di publik (`/cerita`) atau disimpan privat, tanpa wajib login.
- **Masalah & Solusi:** Banyak orang membutuhkan ruang aman tanpa tekanan identitas untuk meluapkan beban hidup, keluarga, atau ekonomi. RuangCerita membolehkan unggah cerita secara anonim (`@user{nomor_urut}`) maupun terautentikasi, dilengkapi interaksi dukungan, notifikasi, serta moderasi dan solusi langsung dari Admin.
- **Target Metrik Sukses:**
  - User (anonim maupun login) dapat mempublikasikan cerita dalam ≤ 3 langkah dari `/` atau `/cerita`.
  - Feed `/cerita` termuat (LCP) < 2,5 detik pada koneksi 4G standar.
  - 100% laporan konten masuk ke antrean `/admin` dan dapat ditindaklanjuti dalam ≤ 2 klik.
  - Beban penyimpanan terdistribusi ke 3 database Neon terpisah agar database utama (`AUTH_DB`) tidak penuh.

## 2. Target Pengguna & Peran
| Peran | Deskripsi | Hak Akses Utama |
| --- | --- | --- |
| Anonim (Tamu) | Pengunjung tanpa login; otomatis mendapat identitas `@user{n}` (berurutan). | Baca feed publik `/cerita` & detail `/cerita/[id]`, buat cerita publik/privat (token sesi di browser), beri reaksi/komentar, edit/hapus cerita sendiri dari browser yang sama, lapor konten. |
| User Terdaftar | Pengguna login via Google OAuth atau email & password. | Semua akses Tamu + riwayat cerita publik & privat lintas perangkat di `/profil`, manajemen edit/hapus cerita sendiri, serta notifikasi in-app persisten. |
| Admin / Moderator | Pengelola platform yang ditunjuk via role `ADMIN`. | Semua akses User Terdaftar + akses `/admin` untuk meninjau laporan, menyembunyikan/menghapus cerita atau komentar melanggar, dan memberi balasan/solusi resmi berlabel Admin kepada user. |

## 3. Ruang Lingkup (Scope)
- **In-Scope (MVP / P0):**
  - Autentikasi opsional (Google OAuth & Email/Password) serta auto-generate username anonim `@user{n}`.
  - Pembuatan cerita dengan visibilitas **Publik** (`/cerita`) atau **Privat** (hanya pemilik/token sesi; Admin hanya melihat jika dilaporkan atau diminta).
  - Kategori cerita dasar (`Hidup`, `Keluarga`, `Ekonomi`, `Lainnya`) dan filter di `/cerita`.
  - Reaksi/dukungan (peluk/like) dan komentar/balasan termasuk balasan solusi resmi Admin.
  - Edit & hapus cerita sendiri (user login via `authorId`; anonim via `editToken` ter-hash).
  - Sistem laporan konten (*report*) dan dashboard moderasi + solusi Admin di `/admin`.
  - Notifikasi in-app (saat cerita mendapat komentar, reaksi milestone, balasan solusi Admin, atau status moderasi).
- **Out-of-Scope (Ditunda Pasca-MVP):**
  - Unggah gambar, audio, atau lampiran media.
  - Pesan langsung (DM) antar-pengguna.
  - Notifikasi email/push notification (FCM/Web Push).
  - Pencarian teks penuh berbasis AI/semantik atau rekomendasi personalisasi.
  - Multi-bahasa (MVP fokus Bahasa Indonesia).

## 4. Sitemap & Alur Utama
- **Halaman:**
  - `/` — Beranda: pengantar singkat nilai ruang aman, ringkasan kategori, dan CTA utama (`Tulis Cerita` & `Baca Cerita`).
  - `/cerita` — Feed cerita publik dengan filter kategori, urutan (`Terbaru`, `Paling Didukung`), dan paginasi.
  - `/cerita/[id]` — Detail cerita, tombol reaksi/dukungan, daftar komentar, badge solusi Admin, serta tombol lapor/edit/hapus.
  - `/tulis` — Form pembuatan cerita (judul opsional/wajib, isi, kategori, pilihan visibilitas Publik/Privat).
  - `/login` & `/register` — Autentikasi email & password serta tombol `Lanjutkan dengan Google`.
  - `/profil` — Daftar cerita publik & privat milik user (atau daftar berbasis sesi lokal untuk anonim) + tab **Notifikasi**.
  - `/admin` — Dashboard khusus `ADMIN`: tab Antrean Laporan, Daftar Cerita Perlu Solusi, dan Log Moderasi.
- **Alur Inti:**
  1. `Tulis Cerita Anonim`: Buka `/` atau `/cerita` → Klik `Tulis Cerita` (`/tulis`) → Pilih kategori & visibilitas → Kirim → Sistem membuat handle `@user{n}` (jika belum ada) & menyimpan `editToken` di browser → Redirect ke `/cerita/[id]` (atau `/profil` jika Privat).
  2. `Interaksi & Notifikasi`: User lain membuka `/cerita/[id]` → Kirim reaksi/komentar → Sistem mencatat entri di `OPS_DB.notifications` → Pemilik cerita melihat indikator unread dan detail notifikasi di `/profil`.
  3. `Laporan & Solusi Admin`: User klik `Laporkan` pada cerita/komentar → Masuk ke `OPS_DB.reports` → Admin buka `/admin` → Ubah status laporan / sembunyikan konten / kirim balasan solusi resmi → User menerima notifikasi dari Admin.

## 5. Spesifikasi Fitur
| ID | Fitur | Prioritas | Deskripsi Singkat | Acceptance Criteria |
| --- | --- | --- | --- | --- |
| F-01 | Autentikasi Opsional & `@user{n}` | P0 | Login via Google OAuth atau email/password; pengunjung tanpa login otomatis mendapat `@user{n}` unik. | User dapat register/login via email+password atau Google dan diarahkan ke `/cerita`. Pengunjung tanpa login yang pertama kali mengirim cerita/komentar otomatis mendapat handle `@user{n}` dari counter atomik di `AUTH_DB` tanpa bentrok duplikasi. |
| F-02 | Tulis & Publikasi Cerita (Publik/Privat) | P0 | Form `/tulis` untuk membuat cerita dengan judul, isi (50–5.000 karakter), kategori, dan visibilitas. | Validasi menolak isi < 50 atau > 5.000 karakter dengan pesan jelas. Cerita `PUBLIC` langsung muncul di `/cerita`; cerita `PRIVATE` tidak muncul di `/cerita` dan hanya dapat diakses pemiliknya (HTTP 403/404 bagi pihak lain). |
| F-03 | Feed Publik & Filter (`/cerita`) | P0 | Daftar cerita publik dengan filter kategori, sort (`Terbaru`/`Terbanyak Didukung`), dan paginasi cursor/offset. | `/cerita` hanya menampilkan cerita `PUBLIC` berstatus `ACTIVE` (tidak `HIDDEN`). Filter kategori memperbarui URL query (`?kategori=ekonomi`) dan menampilkan hasil sesuai dalam ≤ 1 detik. |
| F-04 | Detail Cerita & Reaksi Dukungan | P0 | Halaman `/cerita/[id]` menampilkan cerita lengkap dan tombol toggle dukungan (peluk/like). | Setiap user (login maupun sesi anonim) hanya dapat menambah 1 reaksi aktif per cerita; klik ulang membatalkan reaksi dan jumlah `reactionCount` konsisten di database. |
| F-05 | Komentar & Balasan Solusi Admin | P0 | Kolom komentar berurutan kronologis; balasan dari `ADMIN` diberi penanda `Solusi Admin`. | User/anonim dapat mengirim komentar (1–1.500 karakter). Komentar oleh role `ADMIN` tersimpan dengan flag `isOfficialSolution=true` dan ditampilkan menonjol di `/cerita/[id]`. |
| F-06 | Edit & Hapus Cerita Sendiri | P0 | Pemilik cerita dapat mengubah isi/visibilitas atau menghapus ceritanya. | User login dapat edit/hapus cerita yang cocok dengan `authorId`. User anonim dapat edit/hapus cerita hanya jika mengirim `editToken` valid yang tersimpan di browser; permintaan tanpa izin ditolak `403 Forbidden`. |
| F-07 | Lapor Konten (*Report*) | P0 | Modal lapor pada cerita/komentar dengan alasan preset (`Ujaran Kebencian`, `Ancaman/Bahaya Diri`, `Spam`, `Lainnya`). | Mengirim laporan menyimpan data ke `OPS_DB.reports` berstatus `OPEN` dan mencegah spam laporan ganda dari pelapor yang sama pada item yang sama. |
| F-08 | Dashboard Admin (`/admin`) | P0 | Halaman terproteksi khusus role `ADMIN` untuk moderasi laporan dan memberi solusi ke user. | Non-admin menerima redirect/403 saat mengakses `/admin`. Admin dapat mengubah status laporan (`OPEN` → `RESOLVED`/`DISMISSED`), menyembunyikan/menghapus cerita/komentar (`HIDDEN`), serta mengirim balasan solusi langsung yang menotifikasi user. |
| F-09 | Notifikasi In-App | P0 | Ikon/indikator unread di navigasi dan daftar notifikasi di `/profil`. | Notifikasi dibuat otomatis untuk: komentar baru di cerita user, balasan solusi resmi Admin, dan perubahan status moderasi cerita user. Klik notifikasi menandai `isRead=true` dan mengarahkan ke `/cerita/[id]`. |
| F-10 | Riwayat Cerita Privat & Publik (`/profil`) | P1 | Halaman ringkas untuk melihat daftar cerita milik sendiri, filter status (`Publik`/`Privat`), dan tab notifikasi. | User login melihat seluruh cerita lintas perangkat. User anonim melihat cerita yang `editToken`-nya tersimpan di browser saat ini. |
| F-11 | Bookmark Cerita | P2 | Simpan cerita publik ke daftar baca pribadi. | Hanya tersedia bagi user login; tersimpan di `CONTENT_DB` tanpa mengganggu performa feed utama. |

## 6. Model Data & Strategi Multi-Database (Neon PostgreSQL)
Untuk menjaga performa dan mencegah satu database utama cepat penuh, penyimpanan dibagi menjadi **3 proyek/database Neon independen** (detail lengkap ada di `ARCHITECTURE.md`):

- **Database 1 — `AUTH_DB` (`AUTH_DATABASE_URL`):** Identitas, autentikasi, & counter anonim.
  - Entitas: `users` (`id`, `email`, `passwordHash`, `handle`, `role: USER|ADMIN`, `authProvider`), `anonymous_counter` (`id`, `lastNumber`), `accounts` & `sessions` (OAuth/Auth.js).
- **Database 2 — `CONTENT_DB` (`CONTENT_DATABASE_URL`):** Cerita, reaksi, & komentar (paling cepat tumbuh).
  - Entitas: `stories` (`id`, `authorId?`, `authorHandle`, `editTokenHash?`, `title`, `content`, `category`, `visibility: PUBLIC|PRIVATE`, `status: ACTIVE|HIDDEN|DELETED`, `reactionCount`, `commentCount`, `createdAt`, `updatedAt`), `comments` (`id`, `storyId`, `authorId?`, `authorHandle`, `content`, `isOfficialSolution`, `status`, `createdAt`), `reactions` (`id`, `storyId`, `actorKey`, `type`, `createdAt`).
- **Database 3 — `OPS_DB` (`OPS_DATABASE_URL`):** Moderasi, laporan, & notifikasi.
  - Entitas: `reports` (`id`, `targetType: STORY|COMMENT`, `targetId`, `reporterActorKey`, `reason`, `detail`, `status: OPEN|RESOLVED|DISMISSED`, `resolvedBy`, `createdAt`), `notifications` (`id`, `recipientActorKey`, `type`, `title`, `message`, `targetUrl`, `isRead`, `createdAt`), `moderation_logs` (`id`, `adminId`, `action`, `targetType`, `targetId`, `note`, `createdAt`).

*Catatan relasi lintas DB:* Tidak menggunakan foreign key SQL antar-database. Referensi lintas DB menggunakan ID UUID/CUID yang divalidasi di layer API/server action Next.js.

## 7. Kebutuhan Non-Fungsional & Tech Stack
- **Tech Stack:**
  - Frontend & API: Next.js (App Router) + TypeScript
  - Styling: Tailwind CSS (diselaraskan dengan `DESIGN.md` pada tahap `zero-design`)
  - Auth: Auth.js / NextAuth v5 (Google OAuth + Credentials Provider dengan bcrypt/argon2)
  - Database & ORM: 3 instance **Neon PostgreSQL** dengan **Prisma ORM** (3 client terpisah) atau Drizzle ORM
  - Deployment: **Vercel** (env terpisah untuk 3 koneksi DB + pooling Neon)
- **Standar Kualitas:**
  - **Responsif:** Mobile-first (`360px` s.d. `1440px`), navigasi nyaman di layar sentuh.
  - **Aksesibilitas:** Target WCAG AA (kontras warna memadai, label form eksplisit, navigasi keyboard).
  - **SEO:** Metadata dinamis pada `/` dan `/cerita`; cerita `PRIVATE` dan halaman `/admin` serta `/profil` diberi `noindex, nofollow`.
  - **Keamanan:** Sanitasi output XSS pada isi cerita/komentar, rate limiting pada endpoint tulis/lapor/login, validasi skema input (Zod), proteksi CSRF, serta hashing `passwordHash` dan `editTokenHash` (tidak disimpan plaintext).
