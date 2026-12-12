# PROJECT.md — SIMDATA Pekalongan

> Dokumen acuan. Berikan file ini di awal setiap sesi AI. Perbarui "Status Saat Ini"
> dan "Log Keputusan" setiap kali ada perubahan berarti.

## 1. Ringkasan

SIMDATA Pekalongan adalah alat audit kualitas dan kemutakhiran data sektoral yang bekerja di
atas portal Satu Data Kabupaten Pekalongan (data.pekalongankab.go.id). Aplikasi ini membaca
katalog publik portal, lalu menilai kelengkapan metadata, kemutakhiran sesuai jadwal rilis, dan
kesiapan data untuk dianalisis. Proyek ini adalah prototipe skripsi/magang mahasiswa S1 Sains
Data dan akan disempurnakan selama magang di Diskominfo.

## 2. Posisi proyek

**Portal menampilkan data. SIMDATA memeriksa data.**

| | Portal Satu Data | SIMDATA Pekalongan |
|---|---|---|
| Pengguna | Publik, OPD | Walidata Diskominfo (internal) |
| Tujuan | Menerbitkan dan membagikan dataset | Menilai mutu dan kemutakhiran dataset |
| Isi | Dataset dan metadata | Skor, status, temuan, daftar perbaikan |
| Sumber data | Diunggah OPD | Dibaca dari portal (hanya-baca) |

SIMDATA tidak menyimpan ulang data untuk publik, tidak menggantikan portal, dan tidak menulis
apa pun ke portal.

## 3. Fitur prototipe

1. **Registri dataset**: salinan lokal katalog portal (judul, OPD, tahun, resource, tanggal).
2. **Audit metadata**: kelengkapan field wajib per dataset beserta daftar field yang kosong.
3. **Status kemutakhiran**: dinilai dari frekuensi dan jadwal rilis. Data tahunan tidak
   dianggap terlambat hanya karena tidak diperbarui bulanan. Status: Mutakhir, Menunggu,
   Terlambat, Tidak terjadwal.
4. **Skor kesiapan analisis**: struktur file, konsistensi nama kecamatan, kesesuaian total.
5. **Deteksi seri per tahun**: dataset yang sama tetapi terpecah menjadi satu dataset per tahun.
6. **ML katalog**: klasifikasi kategori dari judul dan deskripsi, kemiripan judul, deteksi
   nilai anomali.
7. **Dashboard ringkasan** untuk walidata.
8. **Login dengan 2 peran**: Admin (menjalankan sinkronisasi/audit, menyetujui akun) dan Viewer
   (hanya melihat). Pendaftaran mandiri menghasilkan akun berstatus *menunggu*; aktif setelah
   disetujui Admin, dengan peran awal Viewer.
9. **Beranda publik** (`/`): informasi umum dan angka agregat katalog. Data rinci dan hasil
   audit hanya setelah login (`/app`).

### Keamanan login (diterapkan di Tahap 5)

- Hash kata sandi **Argon2id** (`argon2-cffi`). Kebijakan: min. 12 karakter, huruf besar,
  huruf kecil, angka, simbol; ditolak jika ada di daftar kata sandi umum.
- Sesi **server-side** di PostgreSQL, ID sesi acak dalam cookie `httpOnly`, `Secure`,
  `SameSite=Strict`. Tidak ada token di `localStorage`. Kedaluwarsa idle 30 menit, absolut 8 jam.
  Sesi dicabut saat logout, ganti kata sandi, atau akun dinonaktifkan.
- **CSRF**: cookie `simdata_csrf` + header `X-CSRF-Token` untuk semua permintaan non-GET.
- **Pembatasan percobaan** (tabel DB, tanpa Redis): 5 gagal per akun → kunci 15 menit;
  batas per IP untuk `/auth/login` dan `/auth/register`.
- Pesan galat **umum** ("Email atau kata sandi salah") agar tidak membocorkan email terdaftar.
  Respons pendaftaran sama, baik email sudah ada maupun belum.
- **TOTP 2FA wajib untuk Admin** (`pyotp`), opsional untuk Viewer.
- Log audit: login berhasil/gagal, persetujuan akun, perubahan peran (tanpa menyimpan kata sandi).
- Header keamanan (CSP, `X-Frame-Options: DENY`, `Referrer-Policy`), HTTPS saat deploy.
- Rute `/app` dijaga di frontend **dan** setiap endpoint dijaga di backend berdasarkan peran.

## 4. Ditunda sampai magang

Upload oleh operator, versi dataset, akses per OPD, forecasting, regresi, laporan PDF,
pelacakan permintaan data. Jangan dikerjakan sebelum ada keputusan baru di Log Keputusan.

## 5. Aturan keamanan dan etika data

- Hanya data **publik** dari portal. Data internal dipakai setelah ada izin tertulis instansi.
- Tidak ada data pribadi (NIK, nama warga, alamat rumah, nomor telepon).
- Data internal tidak boleh diunggah ke layanan AI mana pun.
- Hasil audit tidak dipublikasikan tanpa persetujuan instansi.
- Tidak pernah commit data, `.env`, atau kredensial. Folder `data/` diabaikan Git.
- Akses portal harus sopan: User-Agent jelas (`SIMDATA-Pekalongan-Prototype/0.1 (keperluan
  magang)`), jeda ≥1 detik antarpermintaan, ada timeout, menghormati robots.txt, hasil
  disimpan lokal agar tidak mengunduh ulang.

## 6. Tahap pengerjaan

| # | Tahap | Hasil yang diharapkan |
|---|---|---|
| 0 | Fondasi | Repo, kerangka backend/frontend, design system, cek portal (`docs/temuan-portal.md`) |
| 1 | Pengambilan data | Skrip pengambil katalog yang sopan; salinan mentah di `data/raw/` |
| 2 | Eksplorasi | Notebook profil katalog: OPD, format, tahun, kekosongan metadata |
| 3 | Mesin audit | Modul `services/` untuk metadata, kemutakhiran, kesiapan, seri per tahun + tes |
| 4 | ML katalog | Model klasifikasi kategori, kemiripan judul, anomali + evaluasi tertulis |
| 5 | Backend | Model DB, migrasi Alembic, API REST, autentikasi 2 peran |
| 6 | Frontend | Dashboard, daftar dataset, detail audit, memakai design system |
| 7 | Poles dan demo | Data demo, panduan singkat, skenario presentasi |

## 7. Stack

- Backend: Python 3.12, FastAPI, Pydantic v2, SQLAlchemy 2, Alembic, PostgreSQL 19 (lokal,
  Postgres.app), Pandas, NumPy, scikit-learn, httpx, pytest.
- Frontend: Vite, React, TypeScript strict, Tailwind CSS v4, React Router, Axios, Recharts,
  lucide-react.
- Arsitektur: modular monolith. Tanpa microservices, Redis, atau Celery.

## 8. Konvensi kode

- **Python**: format `black` (panjang baris 100), lint `ruff`. Type hint pada fungsi publik.
- **TypeScript**: format `prettier`, lint `oxlint` (lihat Log Keputusan). Mode `strict`.
- **Bahasa**: nama variabel, fungsi, dan file dalam bahasa Inggris. Teks UI dan dokumentasi
  dalam bahasa Indonesia.
- **Penamaan**: Python `snake_case` (modul, fungsi), `PascalCase` (kelas). TS `camelCase`
  (variabel, fungsi), `PascalCase` (komponen, file komponen `.tsx`).
- **Commit**: Conventional Commits dengan deskripsi berbahasa Indonesia, misalnya
  `feat: tambah audit kelengkapan metadata`, `fix: ...`, `docs: ...`, `chore: ...`,
  `test: ...`, `refactor: ...`.
- **Warna UI**: hanya lewat token di `frontend/src/index.css` (lihat `docs/DESIGN.md`).

## 9. Status Saat Ini

_Terakhir diperbarui: 2026-12-08_

- [x] Checkpoint 1: kerangka repo, `/health`, Vite + Tailwind, commit awal
- [x] Checkpoint 2: PROJECT.md
- [x] Checkpoint 3: design system + `/styleguide` (`docs/DESIGN.md`)
- [x] Checkpoint 4: skrip cek portal dibuat. **Portal tidak terjangkau** (timeout) → `docs/temuan-portal.md`
- [x] Desain v0.2: palet Sunset, gaya kartu membulat; halaman `/`, `/masuk`, `/daftar` (UI saja, backend auth di Tahap 5)
- [x] Auth backend awal (dipercepat dari Tahap 5): daftar, masuk, keluar, `/auth/me`, persetujuan Admin, sesi server-side, CSRF, pembatasan percobaan; halaman `/app`. DB dev SQLite (`simdata_dev.db`); belum: Alembic, PostgreSQL, TOTP Admin, log audit
- [ ] **Berikutnya**: pastikan akses portal (browser, data seluler, ulang saat jam kerja), lalu pilih strategi Tahap 1 (A/B/C)

## 10. Log Keputusan

| Tanggal | Keputusan | Alasan |
|---|---|---|
| 2026-12-07 | PostgreSQL 19 lewat Postgres.app, bukan Homebrew/Docker | Ringan untuk RAM 8 GB, bisa dinyalakan hanya saat dipakai |
| 2026-12-07 | `.venv` dibuat dengan `/usr/local/bin/python3.12` secara eksplisit | Conda `(base)` aktif di shell dan bisa menimpa `python`/`pip` |
| 2026-12-07 | Driver DB `psycopg` v3 | Driver resmi terbaru untuk SQLAlchemy 2, wheel biner tanpa kompilasi |
| 2026-12-07 | Tailwind CSS v4 (token di `@theme` dalam CSS) | Versi terbaru; satu sumber token sekaligus menjadi CSS variables |
| 2026-12-07 | Lint TS memakai `oxlint` bawaan template Vite, bukan ESLint | Lebih ringan dan cepat, aturan kompatibel ESLint. Bisa diganti jika pembimbing mewajibkan ESLint |
| 2026-12-07 | Root repo = folder `SIMDATA Pekalongan/` | Folder sudah terbuka di VS Code, tidak perlu subfolder tambahan |
| 2026-12-07 | Tahap 1 ditunda sampai akses portal jelas | Portal tidak menjawab (port 80/443, ping) pada 2 percobaan; status CKAN belum diketahui |
| 2026-12-08 | Design system v0.2: palet Sunset (oranye), radius hingga 24px, `shadow-md`, sidebar terang | Mengikuti referensi desain pemilik proyek. Holst (emas-cokelat) ditolak: kontras teks putih rendah dan terlalu mirip warna status "Menunggu" |
| 2026-12-08 | Tombol memakai #C2410C, bukan #EA6113 | Teks putih di #EA6113 hanya 3,38:1 (gagal WCAG AA) |
| 2026-12-08 | Beranda publik hanya angka agregat katalog; hasil audit hanya setelah login | Sesuai §5: hasil audit tidak dipublikasikan tanpa persetujuan instansi |
| 2026-12-08 | Pendaftaran mandiri → status menunggu, aktif setelah disetujui Admin, peran awal Viewer | Mencegah sembarang orang mengakses data rinci |
| 2026-12-09 | 3 peran: Admin, Pengelola Data OPD (hanya dataset unit kerjanya), Viewer. Admin memilih peran saat menyetujui; menu dan rute mengikuti peran (`frontend/src/lib/roles.ts`) | Tiap akun punya akses dan tampilan berbeda; pembatasan data per OPD diterapkan backend saat tabel dataset ada (Tahap 5) |
| 2026-12-08 | Sesi server-side + cookie httpOnly, bukan JWT di localStorage | Bisa dicabut seketika, kebal pencurian token lewat XSS, tetap tanpa Redis |
