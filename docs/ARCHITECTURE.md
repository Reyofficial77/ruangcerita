# Arsitektur Sistem — RuangCerita

Dokumen ini menjelaskan struktur teknis, pembagian 3 database Neon PostgreSQL, mekanisme identitas anonim, dan alur keamanan utama untuk [PRD.md](../PRD.md).

## 1. Gambaran Umum Arsitektur

RuangCerita menggunakan pendekatan monolith modular berbasis **Next.js (App Router)** yang di-deploy di **Vercel**, dengan penyimpanan dipisahkan ke **3 database Neon PostgreSQL independen** agar pertumbuhan cerita, komentar, dan log moderasi tidak membebani database autentikasi.

```mermaid
flowchart TB
    User["Browser (Anonim / User / Admin)"]
    App["Next.js App Router (Vercel)<br/>Server Components, Route Handlers & Server Actions"]
    AuthDB[("AUTH_DB (Neon)<br/>Users, Accounts, Sessions,<br/>Anonymous Counter")]
    ContentDB[("CONTENT_DB (Neon)<br/>Stories, Comments, Reactions")]
    OpsDB[("OPS_DB (Neon)<br/>Reports, Notifications,<br/>Moderation Logs")]

    User --> App
    App --> AuthDB
    App --> ContentDB
    App --> OpsDB
```

## 2. Strategi Multi-Database (Neon PostgreSQL)

Tidak ada *foreign key* SQL lintas database. Relasi antar-entitas dari database berbeda menggunakan ID (UUID/CUID) yang divalidasi di layer server Next.js.

| Database | Env Var | Tanggung Jawab | Entitas Utama |
| --- | --- | --- | --- |
| `AUTH_DB` | `AUTH_DATABASE_URL` | Identitas pengguna, sesi login, & penomoran anonim atomik | `users`, `accounts`, `sessions`, `anonymous_counter` |
| `CONTENT_DB` | `CONTENT_DATABASE_URL` | Data konten utama yang paling cepat tumbuh | `stories`, `comments`, `reactions` |
| `OPS_DB` | `OPS_DATABASE_URL` | Operasional moderasi, laporan, & notifikasi | `reports`, `notifications`, `moderation_logs` |

**Catatan Operasional:**
- Setiap database memiliki skema/migrasi dan client ORM terpisah (`authDb`, `contentDb`, `opsDb`).
- Gunakan connection string pooling dari Neon untuk menghindari *connection exhaustion* pada serverless function Vercel.
- Karena tidak ada transaksi SQL lintas-DB, operasi lintas-DB bersifat *sequential & resilient*: simpan data inti (`CONTENT_DB`) terlebih dahulu, lalu catat notifikasi/log ke `OPS_DB`.

## 3. Identitas Pengguna & Akses Anonim

| Aktor | `actorKey` | Hak Kepemilikan Cerita | Penyimpanan |
| --- | --- | --- | --- |
| User Login / Admin | `user:<userId>` | Diverifikasi via `authorId === session.user.id` | Sesi Auth.js (cookie HTTP-only) |
| Anonim (Tamu) | `anon:<handle>` | Diverifikasi via hash `editToken` (`editTokenHash`) | `editToken` & handle disimpan di browser (`localStorage` / cookie) |

**Alur Pembuatan `@user{n}`:**
1. Pengunjung tanpa login mengirim cerita atau komentar pertama.
2. Server menaikkan `lastNumber` secara atomik pada `AUTH_DB.anonymous_counter` di dalam satu transaksi database.
3. Sistem menghasilkan handle unik `@user{n}` sehingga tidak terjadi duplikasi meski ada request bersamaan.

## 4. Alur Request Kritis

- **Tulis Cerita (`/tulis`):** Validasi Zod (panjang 50–5.000 karakter, kategori, visibilitas) → Tentukan identitas (`session.user` atau `@user{n}` + generate `editToken`) → Simpan ke `CONTENT_DB.stories` → Kembalikan respons & simpan `editToken` di browser jika anonim.
- **Lapor Konten:** Validasi alasan & cek duplikasi `(targetType, targetId, reporterActorKey)` → Simpan ke `OPS_DB.reports` berstatus `OPEN`.
- **Moderasi & Solusi Admin (`/admin`):** Middleware/server check memastikan `role === ADMIN` → Admin mengubah status konten di `CONTENT_DB` / menambah komentar `isOfficialSolution=true` → Catat `moderation_logs`, perbarui `reports`, dan buat `notifications` di `OPS_DB`.

## 5. Keamanan & Perlindungan Data

- **Validasi Input:** Semua payload API dan Server Action divalidasi dengan Zod sebelum menyentuh database.
- **Hashing:** `passwordHash` menggunakan bcrypt/argon2; `editToken` anonim di-hash sebelum disimpan sebagai `editTokenHash` di `CONTENT_DB`.
- **XSS & CSRF:** Render teks cerita/komentar sebagai teks ter-escape (tanpa `dangerouslySetInnerHTML`), ditambah proteksi CSRF bawaan Server Actions / Next.js.
- **Rate Limiting:** Terapkan pembatasan request pada endpoint sensitif (`/login`, `/register`, buat cerita, komentar, dan laporan).
- **Otorisasi Ketat:** Cerita `PRIVATE` hanya boleh diakses oleh pemiliknya (`403`/`404` untuk pihak lain). Halaman `/admin` menolak seluruh akses non-`ADMIN`.
