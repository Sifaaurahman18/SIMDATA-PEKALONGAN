# Design System SIMDATA Pekalongan (v0.2)

Contoh hidup: jalankan `npm run dev` di `frontend/`, lalu buka http://localhost:5173/styleguide.

## 1. Arah visual

Bersih, hangat, dan ramah, dengan kartu putih bersudut lembut di atas latar krem muda.
Acuan (v0.2, 2026-12-08): landing page agensi bernuansa oranye (hero besar, tombol pil dengan
lingkaran panah, strip statistik) dan dashboard "kartu membulat" (navigasi pil, angka besar,
grafik batang membulat). Palet: **Sunset** (#EA6113, #F88F22, #FBB931, #FFE3B3).

**Dilarang:** gradien ungu/pink/pelangi, glassmorphism, blur latar, bayangan tebal, emoji
sebagai ikon, semua teks rata tengah, lorem ipsum, animasi berlebihan. Gradien hanya boleh
memakai rampa Sunset (`accent-300` → `accent-400` → `primary-500`) dan hanya untuk bentuk
dekoratif yang **tidak** berada di belakang teks.

## 2. Sumber token

Semua token ada di **`frontend/src/index.css`** dalam blok `@theme static` (Tailwind CSS v4).
Setiap token sekaligus menjadi CSS variable (`--color-primary-600`) dan kelas Tailwind
(`bg-primary-600`, `text-primary-600`, `border-primary-600`).

- Palet bawaan Tailwind **dimatikan** (`--color-*: initial`). Kelas seperti `bg-blue-500` atau
  `text-gray-700` tidak akan menghasilkan CSS. Ini cara memastikan tidak ada warna hardcode.
- Tidak boleh ada kode hex, `rgb()`, atau `hsl()` di file `.ts`/`.tsx`. Cek dengan:
  `grep -rnE '#[0-9a-fA-F]{6}|rgb\(|hsl\(' frontend/src --include='*.tsx'`
- Untuk grafik Recharts yang butuh string warna, pakai `var(--color-chart-1)`.

## 3. Warna

| Token | Hex | Pemakaian |
|---|---|---|
| `ink-900` | #1C1410 | Latar gelap hangat: footer, panel autentikasi |
| `ink-800` | #2E211A | Elemen di atas panel gelap |
| `ink-700` | #EA6113 | Warna merek (grafis) |
| `accent-400` | #F88F22 | Dekoratif saja (gradien, bentuk). **Bukan teks** |
| `accent-300` | #FBB931 | Dekoratif saja. **Bukan teks** |
| `primary-700` | #9A3412 | Hover tombol primary, teks di atas `primary-50` |
| `primary-600` | #C2410C | Tombol primary, tautan, item sidebar aktif |
| `primary-500` | #EA6113 | Warna merek Sunset: cincin fokus, batang grafik, aksen di panel gelap. **Teks putih di atasnya hanya untuk teks ≥24px** (3,38:1) |
| `primary-100` | #FFE3B3 | Batang grafik pasif, teks sekunder di panel gelap |
| `primary-50` | #FFF4EA | Latar ikon, hover tombol secondary/ghost, baris terpilih |
| `bg` | #FAF7F4 | Latar halaman (krem muda) |
| `surface` | #FFFFFF | Kartu, tabel, input, sidebar |
| `border` | #EDE7E1 | Garis pemisah dekoratif |
| `border-strong` | #78716C | Garis tepi input/select/tombol secondary (≥3:1) |
| `fg` | #1C1410 | Teks utama |
| `fg-secondary` | #57534E | Teks sekunder, label |
| `fg-muted` | #78716C | Teks redup. **Hanya di atas `surface` putih** |

Kenapa tombol memakai `primary-600` (#C2410C), bukan #EA6113 asli: teks putih di atas #EA6113
hanya 3,38:1, gagal WCAG AA untuk teks tombol 14px. #C2410C memberi 5,18:1 dan masih terbaca
sebagai oranye Sunset.

**Status.** Selalu tampil sebagai teks, ikon, dan warna sekaligus (komponen `StatusBadge`).

| Status | Teks | Latar | Ikon |
|---|---|---|---|
| Mutakhir / sehat | `success-fg` #15803D | `success-bg` #DCFCE7 | CheckCircle2 |
| Menunggu / perlu perhatian | `warning-fg` #B45309 | `warning-bg` #FEF3C7 | Clock / AlertTriangle |
| Terlambat / bermasalah | `danger-fg` #B91C1C | `danger-bg` #FEE2E2 | XCircle |
| Tidak terjadwal / netral | `neutral-fg` #475569 | `neutral-bg` #E2E8F0 | MinusCircle |

Hijau dipakai hemat, hanya sebagai penanda kondisi sehat. Tombol danger memakai `danger-fg`
sebagai latar, dengan hover `danger-hover` (#991B1B).

**Grafik.**
- Kategorikal (maks. 5 seri): `chart-1` #EA6113, `chart-2` #0F8B8D, `chart-3` #FBB931,
  `chart-4` #1F5AA6, `chart-5` #78716C.
- Berurutan: `seq-1` #FFF4EA → `seq-2` #FFE3B3 → `seq-3` #FBB931 → `seq-4` #F88F22 →
  `seq-5` #EA6113 → `seq-6` #9A3412.
- Oranye primer berdekatan dengan kuning status "Menunggu", jadi status **wajib** tetap memakai
  `StatusBadge` (teks + ikon + warna), jangan hanya warna.
- Gridline `border`, label sumbu `fg-muted`, tanpa efek 3D. Beri label langsung atau legenda
  teks. Warna seri tidak boleh menjadi satu-satunya pembeda.

## 4. Rasio kontras (WCAG 2.1 AA)

Halaman `/styleguide` menghitung ulang semua rasio langsung dari token. Batas: **4,5:1** untuk
teks, **3:1** untuk elemen grafis dan teks besar (≥24px, atau ≥18,5px tebal).

| Teks / latar | Rasio | Hasil |
|---|---|---|
| `fg` / `bg` | 17,01:1 | Lolos |
| `fg` / `primary-50` | 16,75:1 | Lolos |
| `fg-secondary` / `surface` | 7,63:1 | Lolos |
| `fg-secondary` / `bg` | 7,15:1 | Lolos |
| `fg-muted` / `surface` | 4,80:1 | Lolos |
| putih / `primary-600` (tombol) | 5,18:1 | Lolos |
| `primary-600` / `bg` (tautan) | 4,85:1 | Lolos |
| putih / `primary-700` (hover) | 7,31:1 | Lolos |
| `primary-700` / `primary-100` | 5,88:1 | Lolos |
| putih / `ink-900` | 18,15:1 | Lolos |
| `primary-100` / `ink-900` | 14,60:1 | Lolos |
| `primary-500` / `ink-900` | 5,37:1 | Lolos |
| `warning-fg` / `warning-bg` | 4,51:1 | Lolos (tipis) |
| `border-strong` / `surface` (grafis) | 4,80:1 | Lolos (≥3) |
| `primary-500` / `surface` (fokus, grafis) | 3,38:1 | Lolos (≥3) |

**Kombinasi yang TIDAK lolos, jadi dilarang:**

| Teks / latar | Rasio | Aturan |
|---|---|---|
| putih / `primary-500` | 3,38:1 | Hanya teks ≥24px. Tombol pakai `primary-600` |
| putih / `accent-400`, `accent-300` | 2,35 / <2 | Jangan pernah ada teks di atasnya |
| `fg-muted` / `bg` | 4,49:1 | Di latar halaman, pakai `fg-secondary` |
| `border` / `surface` | <1,3:1 | Hanya pemisah dekoratif, bukan tepi input |
| `chart-3` #FBB931 / putih | <2:1 | Seri grafik saja, beri label langsung |

## 5. Tipografi

- Judul: **Plus Jakarta Sans** 600/700 (`font-display`, otomatis untuk `h1`–`h4`).
  Isi: **Inter** 400/500/600 (`font-sans`, bawaan `body`).
- Dimuat lokal lewat `@fontsource` (diimpor di `main.tsx`), tanpa CDN, sehingga tetap jalan
  di jaringan internal.
- Skala (skala bawaan Tailwind diganti):

| Kelas | Ukuran | Pemakaian |
|---|---|---|
| `text-xs` | 12px | Keterangan, badge, header tabel. Batas terkecil |
| `text-sm` | 14px | Isi tabel, label, tombol |
| `text-base` | 16px | Teks biasa |
| `text-lg` | 20px | Judul bagian |
| `text-xl` | 24px | Judul halaman |
| `text-2xl` | 30px | Angka kartu metrik, judul besar |

- Line-height 1,5 untuk semua ukuran.
- Angka di tabel dan kartu metrik: kelas `tabular` (`font-variant-numeric: tabular-nums`),
  rata kanan di tabel.
- Format angka Indonesia lewat `lib/format.ts`: `formatNumber(2062)` → "2.062",
  `formatPercent(0.453)` → "45,3%". Jangan memformat angka secara manual.

## 6. Bentuk, spasi, bayangan

- Radius: `rounded-sm` 6px, `rounded-md` 10px (input, tombol kotak), `rounded-lg` 16px
  (kartu, tabel), `rounded-xl` 24px (panel besar, hero, banner ajakan), `rounded-full` (tombol
  pil, badge, item navigasi aktif, batang grafik).
- Tombol utama di halaman publik berbentuk pil; tombol ajakan memakai lingkaran panah di kanan.
- Bayangan: `shadow-sm` (kartu biasa) dan `shadow-md` (kartu mengambang di hero). Tidak ada
  bayangan lain.
- Spasi kelipatan 4px. Lebar konten maks. 1280px (`max-w-content`).
- Rata kiri sebagai bawaan. Rata tengah hanya untuk isi tombol.

## 7. Tata letak dan responsif (mobile-first)

Komponen `components/layout/AppShell.tsx`:

| Lebar | Sidebar | Lainnya |
|---|---|---|
| ≥1024px | Tetap di kiri, 248px, putih, berlabel; item aktif pil `primary-600` | Top bar putih 56px, border bawah |
| 768–1023px | Ikon saja, 72px, label muncul sebagai tooltip saat hover/fokus | |
| <768px | Drawer dari tombol menu; tutup dengan Esc, tombol ×, atau klik latar | Kartu metrik 1 kolom (metrik kecil 2 kolom); tabel menjadi daftar kartu |

- Area sentuh minimal 44×44px (`min-h-11`, `size-11`).
- Fokus keyboard: outline 2px `primary-500` dengan offset 2px, global lewat `:focus-visible`.
- `prefers-reduced-motion: reduce` mematikan animasi dan transisi secara global.
- Ada tautan "Lewati ke konten" untuk pengguna keyboard.

## 8. Komponen (`frontend/src/components/ui/`)

| Komponen | Catatan pemakaian |
|---|---|
| `Button` | Varian `primary`, `secondary`, `ghost`, `danger`; prop `loading`, `disabled`, `icon`. Satu primary per area. Danger hanya untuk tindakan yang tidak bisa dibatalkan |
| `StatusBadge` | `healthy`, `pending`, `attention`, `late`, `unscheduled`. Label bisa diganti, ikon tetap |
| `Card` | Wadah dasar: `surface`, `border`, `rounded-lg`, `shadow-sm` |
| `MetricCard` | Label, angka besar (sudah diformat), keterangan perubahan; `tone` good/bad/neutral |
| `TextInput`, `Select`, `SearchInput` | Selalu berlabel (SearchInput lewat `aria-label`); `hint` dan `error` dihubungkan dengan `aria-describedby` |
| `DataTable` | Header sticky, zebra `bg`, kolom `numeric` rata kanan dan tabular, kolom pertama menempel saat digulir horizontal; <768px menjadi kartu |
| `Skeleton` | Placeholder loading; bungkus dengan `aria-busy="true"` |
| `EmptyState`, `ErrorState` | Ikon kecil, judul, penjelasan, tombol tindakan / "Coba lagi" |

Ikon: hanya `lucide-react`, ukuran 16–20px, selalu `aria-hidden` jika ada teks di sebelahnya.

## 9. Halaman publik dan autentikasi

| Rute | Halaman | Akses |
|---|---|---|
| `/` | Beranda: hero, fitur, ringkasan katalog agregat, tentang, alur akses | Publik |
| `/masuk` | Masuk | Publik |
| `/daftar` | Ajukan akun (menunggu persetujuan Admin) | Publik |
| `/app/*` | Aplikasi internal (dashboard, dataset, audit) | Wajib login (`RequireAuth`) |

Halaman publik hanya boleh menampilkan angka agregat katalog (jumlah dataset, OPD, rentang
tahun). Skor, status, dan temuan audit per dataset hanya di `/app`.
