# Design System SIMDATA Pekalongan (v0.1)

Contoh hidup: jalankan `npm run dev` di `frontend/`, lalu buka http://localhost:5173/styleguide.

## 1. Arah visual

Alat kerja profesional yang tenang, bersih, dan padat informasi. Acuan: IBM Carbon (tabel dan
dashboard data), GOV.UK Design System (kejelasan, aksesibilitas), Linear dan Stripe Dashboard
(kerapian, hierarki).

**Dilarang:** gradien ungu/pink/pelangi, glassmorphism, blur latar, bayangan tebal, radius
>8px (kecuali badge pil), emoji sebagai ikon, ikon dekoratif besar di setiap kartu, semua teks
rata tengah, lorem ipsum, animasi berlebihan.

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
| `navy-900` | #0B1F3A | Latar sidebar |
| `navy-800` | #12315A | Hover dan item aktif di sidebar |
| `navy-700` | #1A4480 | Logo/brand mark |
| `primary-700` | #174A8B | Hover tombol primary |
| `primary-600` | #1F5AA6 | Tombol primary, tautan, elemen aktif |
| `primary-500` | #2F73C4 | Cincin fokus |
| `primary-100` | #DCE8F7 | Teks item sidebar yang tidak aktif |
| `primary-50` | #EEF4FB | Latar baris terpilih/hover, hover tombol secondary/ghost |
| `bg` | #F6F8FB | Latar halaman, baris zebra |
| `surface` | #FFFFFF | Kartu, tabel, input |
| `border` | #E2E8F0 | Garis pemisah dekoratif |
| `border-strong` | #64748B | Garis tepi input/select/tombol secondary (≥3:1) |
| `fg` | #0F172A | Teks utama |
| `fg-secondary` | #475569 | Teks sekunder, label |
| `fg-muted` | #64748B | Teks redup. **Hanya di atas `surface` putih** |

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
- Kategorikal (aman untuk buta warna, maks. 5 seri): `chart-1` #1F5AA6, `chart-2` #0F8B8D,
  `chart-3` #D99A0B, `chart-4` #D1603D, `chart-5` #64748B.
- Berurutan: `seq-1` #EEF4FB → `seq-2` #B9D0EC → `seq-3` #6F9FD6 → `seq-4` #2F73C4 →
  `seq-5` #174A8B → `seq-6` #0B1F3A.
- Gridline `border`, label sumbu `fg-muted`, tanpa efek 3D. Beri label langsung atau legenda
  teks. Warna seri tidak boleh menjadi satu-satunya pembeda.

## 4. Rasio kontras (WCAG 2.1 AA)

Dihitung dengan rumus luminans relatif WCAG. Halaman `/styleguide` menghitung ulang rasio ini
langsung dari token, sehingga perubahan token akan langsung terlihat di sana.
Batas: **4,5:1** untuk teks, **3:1** untuk elemen grafis (garis tepi kontrol, cincin fokus).

| Teks / latar | Rasio | Hasil |
|---|---|---|
| `fg` / `surface` | 17,85:1 | Lolos |
| `fg` / `bg` | 16,78:1 | Lolos |
| `fg` / `primary-50` | 16,13:1 | Lolos |
| `fg-secondary` / `surface` | 7,58:1 | Lolos |
| `fg-secondary` / `bg` | 7,12:1 | Lolos |
| `fg-muted` / `surface` | 4,76:1 | Lolos |
| `primary-600` / `surface` (tautan) | 6,84:1 | Lolos |
| `primary-600` / `bg` | 6,43:1 | Lolos |
| `primary-700` / `primary-100` | 7,09:1 | Lolos |
| putih / `primary-600` (tombol) | 6,84:1 | Lolos |
| putih / `primary-700` (hover) | 8,79:1 | Lolos |
| putih / `primary-500` | 4,81:1 | Lolos |
| putih / `danger-fg` (tombol danger) | 6,47:1 | Lolos |
| putih / `danger-hover` | 8,31:1 | Lolos |
| putih / `navy-900` | 16,52:1 | Lolos |
| putih / `navy-800` | 13,02:1 | Lolos |
| `primary-100` / `navy-900` (item sidebar) | 13,32:1 | Lolos |
| `primary-100` / `navy-800` | 10,50:1 | Lolos |
| `success-fg` / `success-bg` | 4,57:1 | Lolos (tipis) |
| `warning-fg` / `warning-bg` | 4,51:1 | Lolos (tipis) |
| `danger-fg` / `danger-bg` | 5,30:1 | Lolos |
| `neutral-fg` / `neutral-bg` | 6,15:1 | Lolos |
| `border-strong` / `surface` (grafis) | 4,76:1 | Lolos (≥3) |
| `primary-500` / `surface` (fokus, grafis) | 4,81:1 | Lolos (≥3) |
| `primary-500` / `navy-900` (fokus di sidebar) | 3,44:1 | Lolos (≥3) |

**Kombinasi yang TIDAK lolos, jadi dilarang:**

| Teks / latar | Rasio | Aturan |
|---|---|---|
| `fg-muted` / `bg` | 4,47:1 | Di latar halaman, pakai `fg-secondary` |
| `fg-muted` / `primary-50` | 4,30:1 | Di baris terpilih, pakai `fg-secondary` |
| `fg-muted` / `neutral-bg` | 3,86:1 | Jangan dipakai |
| `border` / `surface` | 1,23:1 | Hanya untuk pemisah dekoratif, bukan tepi input |
| `chart-3` #D99A0B / putih | 2,45:1 | Jangan dipakai untuk teks. Sebagai seri grafik, beri label langsung atau garis tepi `fg-secondary` |
| `chart-4` #D1603D / putih | 3,85:1 | Boleh untuk area/batang, jangan untuk teks kecil |
| `chart-2` #0F8B8D / putih | 4,12:1 | Boleh untuk area/batang, jangan untuk teks kecil |

Konsekuensinya, baris zebra memakai `bg` sehingga teks di dalam tabel hanya boleh `fg` atau
`fg-secondary`, bukan `fg-muted`.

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

- Radius: `rounded-sm` 4px, `rounded-md` 6px (tombol, input), `rounded-lg` 8px (kartu, tabel),
  `rounded-full` hanya untuk badge pil. Radius lain sudah dihapus dari tema.
- Bayangan: hanya `shadow-sm` (sangat tipis). Bayangan lain sudah dihapus dari tema.
- Spasi kelipatan 4px (skala Tailwind bawaan: `p-1` = 4px). Lebar konten maks. 1280px
  (`max-w-content`).
- Rata kiri sebagai bawaan. Rata tengah hanya untuk isi tombol.

## 7. Tata letak dan responsif (mobile-first)

Komponen `components/layout/AppShell.tsx`:

| Lebar | Sidebar | Lainnya |
|---|---|---|
| ≥1024px | Tetap di kiri, 248px, `navy-900`, berlabel | Top bar putih 56px, border bawah |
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
