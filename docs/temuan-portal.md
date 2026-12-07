# Temuan Pemeriksaan Portal — data.pekalongankab.go.id

- Tanggal pemeriksaan: 7 Desember 2026, pukul 23.39 dan 23.42 WIB (dua kali percobaan)
- Alat: `backend/scripts/check_portal.py` (User-Agent
  `SIMDATA-Pekalongan-Prototype/0.1 (keperluan magang)`, jeda ≥1 detik, timeout 20 detik)
- Jaringan: Wi-Fi rumah pengembang (MacBook Air)
- Hasil mentah: `data/raw/portal_check/summary.json` (tidak masuk Git)

> **Kesimpulan singkat: portal tidak dapat dijangkau dari jaringan pengembang, sehingga
> pertanyaan inti Tahap 0 (apakah CKAN, field apa saja, ada tanggal/frekuensi atau tidak)
> BELUM TERJAWAB.** Laporan ini hanya mencatat apa yang benar-benar teramati.

## 1. Ringkasan

1. Nama domain `data.pekalongankab.go.id` aktif di DNS dan menunjuk ke IP **103.149.203.43**.
   Jawaban DNS lokal, Cloudflare (1.1.1.1), dan Google (8.8.8.8) sama.
2. Server di IP tersebut **tidak menjawab sama sekali**, baik lewat HTTPS (port 443), HTTP
   (port 80), maupun ping. Semua 5 permintaan skrip gagal dengan `ConnectTimeout`, dua kali
   berturut-turut dengan selang 3 menit.
3. Koneksi internet pengembang normal (situs lain membalas). Situs induk `pekalongankab.go.id`
   membalas, tetapi dengan kode **403** untuk klien non-browser.
4. Karena tidak ada respons, **robots.txt, API CKAN, dan halaman HTML belum bisa dibaca**.
   Status CKAN, field metadata, jumlah dataset, dan daftar OPD semuanya belum diketahui.
5. Perlu keputusan Anda: cek akses dari browser dan jaringan lain dulu (lihat bagian 7),
   sebelum Tahap 1 direncanakan.

## 2. Terverifikasi

| Fakta | Bukti |
|---|---|
| DNS `data.pekalongankab.go.id` → 103.149.203.43 | `dscacheutil`, `dig @1.1.1.1`, `dig @8.8.8.8` |
| Port 443 dan 80 di IP itu tidak menerima koneksi dari jaringan pengembang | `curl` timeout 25 detik; `nc -z` gagal |
| IP itu tidak membalas ping | 100% packet loss |
| `/robots.txt`, `/api/3/action/status_show`, `/api/3/action/package_search?rows=1`, `/api/3/action/organization_list`, `/dataset` semuanya gagal terhubung | Log skrip, 2 kali percobaan |
| Internet pengembang berfungsi | `example.com` → 200 |
| `pekalongankab.go.id` (situs induk) aktif tetapi menolak `curl` | HTTP 403 dalam 0,26 detik |

## 3. Asumsi atau belum diverifikasi

| Hal | Status |
|---|---|
| Portal berbasis CKAN | **Belum diverifikasi.** Banyak portal Satu Data daerah memakai CKAN, tetapi itu bukan bukti untuk portal ini |
| Jumlah dataset (angka 2.062 yang dipakai sebagai contoh di styleguide) | **Belum diverifikasi.** Hanya angka ilustrasi |
| Penyebab server tidak menjawab | **Belum diketahui.** Kemungkinan: (a) server mati atau sedang dalam pemeliharaan; (b) firewall hanya menerima jaringan tertentu, misalnya jaringan pemerintah atau IP tertentu; (c) masalah rute antara ISP pengembang dan server |
| Arti 403 di situs induk | Kemungkinan WAF yang menolak klien non-browser. Belum diuji lebih jauh (sengaja, karena di luar lingkup) |

## 4. Field metadata yang tersedia dan contohnya

**Belum dapat diperiksa.** Jika nanti terbukti CKAN, field yang akan dicek skrip (otomatis lewat
`package_show` untuk satu dataset) adalah: `title`, `notes`, `organization`, `groups`, `tags`,
`resources` (beserta `format`, `url`, `created`, `last_modified`), `metadata_created`,
`metadata_modified`, `extras`, dan field kustom lain. Daftar ini adalah **apa yang akan
diperiksa**, bukan apa yang sudah ditemukan.

## 5. Informasi tanggal pembaruan dan frekuensi

**Belum diketahui.** Ini penting untuk fitur status kemutakhiran, karena aturan "data tahunan
tidak dianggap terlambat" membutuhkan field frekuensi atau jadwal rilis. Hal-hal yang perlu
dicek ketika portal sudah bisa diakses:
- Apakah ada field frekuensi, misalnya di `extras` atau field kustom seperti `frequency`/`periodisitas`.
- Apakah `metadata_modified` mencerminkan pembaruan data atau hanya perubahan metadata.
- Apakah tahun data tercantum di judul (misalnya "... Tahun 2023") atau di field terpisah.

## 6. Risiko dan keterbatasan

1. **Akses.** Jika portal hanya bisa diakses dari jaringan tertentu, pengambilan data
   mungkin harus dilakukan dari kantor Diskominfo saat magang, atau melalui ekspor resmi dari
   walidata.
2. **Ketersediaan.** Jika server sering mati, SIMDATA harus bekerja dari salinan lokal
   (sudah sesuai rancangan: hasil disimpan di `data/raw/`).
3. **Platform tidak diketahui.** Strategi pengambilan berbeda jauh antara API CKAN (rapi,
   terstruktur) dan scraping HTML (rapuh, lebih lambat, lebih membebani server).
4. **Jadwal prototipe.** Tahap 1–3 bergantung pada data katalog. Tanpa akses, tahap itu
   tertunda atau harus memakai sampel manual.
5. **Etika.** Jangan mencoba melewati pembatasan, misalnya dengan proxy, VPN luar negeri,
   atau menyamar sebagai browser. Jika portal sengaja dibatasi, jalurnya adalah izin instansi.

## 7. Rekomendasi strategi Tahap 1 (BELUM dijalankan)

**Langkah 0 — pastikan akses (perlu Anda lakukan, sekitar 10 menit):**
1. Buka https://data.pekalongankab.go.id di Chrome/Safari pada Mac ini.
2. Buka alamat yang sama dari HP dengan **data seluler** (Wi-Fi dimatikan).
3. Coba lagi besok siang (jam kerja), lalu jalankan:
   `cd backend && .venv/bin/python scripts/check_portal.py --refresh`

| Hasil langkah 0 | Artinya | Strategi Tahap 1 |
|---|---|---|
| Skrip berhasil, CKAN terdeteksi | Portal tadi sedang mati | **A. API CKAN.** `package_search` bertahap (`rows=100`, `start=0,100,…`), jeda ≥1 detik, simpan tiap halaman JSON ke `data/raw/`. Sekitar 20 permintaan untuk ±2.000 dataset. Unduh file resource hanya untuk sampel kecil |
| Skrip berhasil, bukan CKAN | Portal tadi sedang mati | **B. HTML.** Skrip sudah mencatat pola pagination dan tautan dari 2 halaman. Scraping daftar dataset dengan jeda ≥2 detik, simpan HTML mentah, parse secara offline |
| Browser/HP bisa, skrip tetap gagal | Akses dibatasi menurut jaringan atau klien | Jangan diakali. Tanyakan ke Diskominfo apakah boleh, dan dari jaringan mana |
| Semua gagal | Server mati atau dibatasi untuk publik | **C. Jalur resmi.** Minta ekspor katalog (CSV/JSON) ke walidata Diskominfo; sementara itu, siapkan sampel manual kecil (10–20 dataset) untuk menguji mesin audit |

Sesuai aturan proyek, langkah apa pun di tabel ini baru dijalankan setelah ada keputusan Anda.
