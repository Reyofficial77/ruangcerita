# Roadmap Pengembangan — RuangCerita

Rencana kerja bertahap berdasarkan spesifikasi fitur pada [PRD.md](../PRD.md) dan desain sistem pada [ARCHITECTURE.md](./ARCHITECTURE.md).

## Fase 1 — Setup & Fondasi
- [x] Inisialisasi proyek Next.js (App Router, TypeScript, Tailwind CSS)
- [ ] Susun dan selaraskan `DESIGN.md` (token warna, tipografi, komponen dasar)
- [ ] Provisioning 3 proyek/database Neon PostgreSQL (`AUTH_DB`, `CONTENT_DB`, `OPS_DB`)
- [ ] Konfigurasi 3 client ORM terpisah dan variabel lingkungan (`.env.local`)
- [ ] Setup Auth.js / NextAuth v5 (Google OAuth + Credentials) dan helper sesi anonim (`actorKey` & `editToken`)
- [x] Bangun layout utama, navigasi responsif, dan halaman pengantar `/`

## Fase 2 — Fitur Inti (MVP / P0)
- [ ] **F-01** — Autentikasi opsional (`/login`, `/register`) & counter atomik `@user{n}` di `AUTH_DB`
- [ ] **F-02** — Form `/tulis` dengan validasi Zod dan penyimpanan cerita `PUBLIC`/`PRIVATE` di `CONTENT_DB`
- [ ] **F-03** — Feed publik `/cerita` dengan filter kategori, urutan (`Terbaru`/`Paling Didukung`), dan paginasi
- [ ] **F-04** — Halaman detail `/cerita/[id]` dan tombol toggle reaksi dukungan
- [ ] **F-05** — Komentar kronologis & penanda `Solusi Admin` (`isOfficialSolution=true`)
- [ ] **F-06** — Edit & hapus cerita sendiri (validasi `authorId` atau `editTokenHash`)
- [ ] **F-07** — Modal & endpoint lapor konten (*report*) ke `OPS_DB.reports`
- [ ] **F-08** — Dashboard moderasi & solusi resmi Admin di `/admin`
- [ ] **F-09** — Notifikasi in-app (`OPS_DB.notifications`) dan indikator unread

## Fase 3 — Polish, QA & Deployment
- [ ] Uji responsivitas mobile-first (`360px` s.d. `1440px`)
- [ ] Audit aksesibilitas dasar (WCAG AA, kontras, label form, navigasi keyboard)
- [ ] Verifikasi SEO metadata & `noindex, nofollow` pada halaman `/admin`, `/profil`, dan cerita privat
- [ ] Uji keamanan: sanitasi XSS, validasi Zod, rate limiting, proteksi CSRF, dan hashing password/`editToken`
- [ ] Pengujian alur inti (anonim, user terdaftar, moderasi admin) & verifikasi LCP `/cerita` < 2,5 detik
- [ ] Konfigurasi environment production & deployment ke Vercel

## Fase 4 — Pasca-MVP (P1 / P2)
- [ ] **F-10 (P1)** — Halaman `/profil` lengkap untuk riwayat cerita publik/privat & filter status
- [ ] **F-11 (P2)** — Fitur bookmark cerita publik bagi user terdaftar
- [ ] Eksplorasi fitur lanjutan yang ditunda: unggah media, notifikasi email/web push, dan pencarian lanjutan
