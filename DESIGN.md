# DESIGN.md: RuangCerita

Arah: hangat, tenang, tepercaya. Minimalis, ruang kosong luas, referensi Notion (kesederhanaan dan hairline, bukan warna ungu atau dekorasinya). Mobile-first, light + dark, UI Bahasa Indonesia.

## 1. Warna (60-30-10)

| Token | Light | Dark | Pakai |
| --- | --- | --- | --- |
| `bg` (60%) | `#F7F9FB` | `#121820` | Latar halaman |
| `surface` (30%) | `#FCFDFE` | `#1A222C` | Kartu, form, nav |
| `surface-muted` | `#EDF2F7` | `#222C38` | Hover, chip, skeleton |
| `text` | `#1C2733` | `#E6EBF1` | Teks utama |
| `text-muted` | `#52606F` | `#A3B0BE` | Meta, caption |
| `border` | `#DDE4EC` | `#2C3845` | Hairline dekoratif 1px |
| `border-control` | `#738294` | `#687A8E` | Border input (kontras 3:1) |
| `accent` (10%) | `#2F5D8C` | `#8DB8E8` | CTA utama, tab aktif, focus, tautan |
| `accent-hover` | `#264C73` | `#A6C8EE` | Hover/active CTA |
| `on-accent` | `#FCFDFE` | `#0F1A26` | Teks di atas accent |
| `danger` | `#A63A32` | `#F0A099` | Error, hapus, lapor |
| `success` | `#2F6B4F` | `#8FCFAE` | Berhasil |

Tema mengikuti `prefers-color-scheme`, dengan tombol ganti tema yang disimpan di browser. Accent tidak dipakai pada H1, ikon hiasan, atau badge kategori.

## 2. Tipografi

- UI: **Plus Jakarta Sans**, `system-ui, sans-serif`.
- Isi cerita dan komentar: **Lora**, `Georgia, serif`.
- Muat lewat `next/font`.

| Style | Mobile / Desktop | Weight | Line-height |
| --- | --- | --- | --- |
| H1 | 32 / 44px | 700 | 1.2 |
| H2 | 24 / 30px | 700 | 1.3 |
| H3 | 20 / 22px | 600 | 1.35 |
| H4 | 18px | 600 | 1.4 |
| H5 | 16px | 600 | 1.4 |
| H6 | 14px | 600 | 1.4 |
| Body | 16px | 400 | 1.6 |
| Cerita (Lora) | 17 / 19px | 400 | 1.8 |
| Label, tombol | 14px | 600 | 1.4 |
| Caption | 13px | 400 | 1.5 |

## 3. Spacing, Radius, Shadow

- Spacing: 4, 8, 12, 16, 24, 32, 48, 64, 96px.
- Radius: input dan tombol 8px, kartu 12px, modal 16px, chip 999px.
- Shadow hanya untuk dropdown, modal, drawer: `0 8px 24px rgb(15 26 38 / .14)`.

## 4. Layout

- Breakpoint: mobile 360-767px, tablet 768-1023px, desktop 1024px ke atas.
- Container: 1080px. Kolom baca: 680px. Form: 640px.
- Padding samping: 16px mobile, 32px desktop. Tanpa scroll horizontal.
- Header sticky 64px, solid. Nav: Beranda, Baca Cerita, Profil, tombol `Tulis Cerita`. Mobile: drawer.
- Landmark: `header`, `nav`, `main`, `footer`.

| Halaman | Komposisi |
| --- | --- |
| `/` | Hero rata kiri (judul, 1 kalimat, `Tulis Cerita` + `Baca Cerita`), daftar kategori berupa baris hairline, penjelasan anonim vs akun 2 kolom |
| `/cerita` | Filter chip + urutan, daftar 1 kolom (judul, 3 baris isi, handle, waktu, dukungan), paginasi |
| `/cerita/[id]` | Kolom baca, reaksi, komentar. Menu lapor/edit/hapus |
| `/tulis` | Judul, textarea besar dengan hitungan 50-5.000, kategori, pilihan Publik/Privat dengan penjelasan, `Kirim Cerita` |
| `/login`, `/register` | 1 kartu tengah maks 400px |
| `/profil` | Tab: Cerita Saya, Notifikasi |
| `/admin` | Desktop: sidebar + tabel. Mobile: tab + daftar |

## 5. Komponen dan State

- **Tombol** (tinggi min 44px): primary (accent), secondary (border-control), ghost, danger. Hover: warna digeser. Active: `translateY(1px)`. Disabled: opacity .5, `cursor: not-allowed`. Loading: teks "Mengirim..." dan disabled.
- **Focus-visible:** outline 2px accent, offset 2px, untuk semua elemen interaktif.
- **Kartu cerita:** flat, surface, border 1px. Hover: border accent.
- **Input:** tinggi min 44px, label selalu terlihat. Error: border danger + pesan di bawah field. Teks tulisan tidak hilang saat gagal.
- **Chip kategori:** netral. Aktif: border dan teks accent, `aria-pressed`.
- **Reaksi:** tombol "Dukung" + jumlah, `aria-pressed`.
- **Solusi Admin:** label teks "Solusi Admin", border 2px accent, latar surface-muted.
- **Modal lapor:** focus trap, Esc menutup.
- **Notifikasi:** belum dibaca ditandai titik + teks tebal.
- **Kosong:** "Belum ada cerita di kategori ini." + `Tulis Cerita`.
- **Gagal muat:** "Cerita gagal dimuat." + `Coba Lagi`.
- **Sukses:** toast "Cerita berhasil dikirim."

## 6. Gerak

Halus: transisi warna dan border 150ms, drawer/modal 200ms ease-out. Tanpa parallax atau 3D. Hormati `prefers-reduced-motion: reduce`.

## 7. Aturan Konten

- Tanpa em dash, radial glow, gradient, atau data/kontak karangan.
- Kontras teks minimal WCAG AA.
- `<img>` wajib punya `width` dan `height`.
- Nada copy lembut dan tidak menghakimi.

## 8. Belum Ditentukan

- Tautan bantuan darurat untuk laporan "Ancaman/Bahaya Diri" dan halaman `/tulis`. Wajib diisi dengan kontak resmi yang sudah diverifikasi sebelum rilis.
