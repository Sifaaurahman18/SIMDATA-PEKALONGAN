import type { LucideIcon } from "lucide-react";
import {
  ArrowRight,
  CalendarClock,
  CheckCircle2,
  ClipboardCheck,
  Database,
  FileSearch,
  KeyRound,
  Landmark,
  LayoutDashboard,
  ShieldCheck,
  UserPlus,
} from "lucide-react";
import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { BrandMark } from "../components/brand/BrandMark";
import { Skeleton } from "../components/ui/Skeleton";
import { api } from "../lib/api";
import { formatNumber } from "../lib/format";

/**
 * Ringkasan katalog yang boleh tampil publik. Hanya angka agregat dari katalog portal
 * yang memang sudah publik; skor dan temuan audit tidak pernah tampil di sini
 * (PROJECT.md §5: hasil audit tidak dipublikasikan tanpa persetujuan instansi).
 */
interface PublicSummary {
  datasetCount: number;
  organizationCount: number;
  yearMin: number;
  yearMax: number;
  lastSyncedAt: string;
}

type SummaryState =
  | { status: "loading" }
  | { status: "ready"; data: PublicSummary }
  | { status: "unavailable" };

function usePublicSummary(): SummaryState {
  const [state, setState] = useState<SummaryState>({ status: "loading" });
  useEffect(() => {
    let active = true;
    api
      .get<PublicSummary>("/public/summary")
      .then(({ data }) => active && setState({ status: "ready", data }))
      .catch(() => active && setState({ status: "unavailable" }));
    return () => {
      active = false;
    };
  }, []);
  return state;
}

const navLinks = [
  { href: "#tentang", label: "Tentang" },
  { href: "#ringkasan", label: "Ringkasan Data" },
  { href: "#akses", label: "Akses" },
];

const features: Array<{ icon: LucideIcon; title: string; body: string }> = [
  {
    icon: ClipboardCheck,
    title: "Audit metadata",
    body: "Kelengkapan field wajib setiap dataset beserta daftar yang masih kosong.",
  },
  {
    icon: CalendarClock,
    title: "Status kemutakhiran",
    body: "Dinilai dari jadwal rilis, bukan sekadar tanggal unggah terakhir.",
  },
  {
    icon: FileSearch,
    title: "Kesiapan analisis",
    body: "Struktur file, konsistensi nama kecamatan, dan kesesuaian total.",
  },
];

const accessSteps: Array<{ icon: LucideIcon; title: string; body: string }> = [
  {
    icon: UserPlus,
    title: "Ajukan akun",
    body: "Isi formulir pendaftaran dengan email dan unit kerja Anda.",
  },
  {
    icon: ShieldCheck,
    title: "Diverifikasi Admin",
    body: "Admin Diskominfo memeriksa dan menyetujui permohonan sebelum akun aktif.",
  },
  {
    icon: LayoutDashboard,
    title: "Masuk ke aplikasi",
    body: "Lihat skor, status, dan temuan audit sesuai peran Anda.",
  },
];

function PublicHeader() {
  return (
    <header className="sticky top-0 z-30 border-b border-border bg-surface shadow-sm">
      <div className="mx-auto flex h-16 max-w-content items-center gap-4 px-4 md:px-6">
        <BrandMark />
        <nav
          aria-label="Navigasi halaman"
          className="ml-6 hidden flex-1 md:block"
        >
          <ul className="flex gap-1">
            {navLinks.map((link) => (
              <li key={link.href}>
                <a
                  href={link.href}
                  className="inline-flex min-h-11 items-center rounded-full px-4 text-sm font-medium text-fg-secondary hover:bg-primary-50 hover:text-fg"
                >
                  {link.label}
                </a>
              </li>
            ))}
          </ul>
        </nav>
        <div className="ml-auto flex items-center gap-2">
          <Link
            to="/masuk"
            className="inline-flex min-h-11 items-center rounded-full px-4 text-sm font-medium text-primary-600 hover:bg-primary-50"
          >
            Masuk
          </Link>
          <Link
            to="/daftar"
            className="inline-flex min-h-11 items-center rounded-full bg-primary-600 px-5 text-sm font-medium text-white hover:bg-primary-700"
          >
            Daftar
          </Link>
        </div>
      </div>
    </header>
  );
}

/** Ilustrasi pratinjau dashboard. Dekoratif, bukan data sungguhan. */
function HeroPreview() {
  const bars = [48, 72, 56, 88, 64, 80];
  return (
    <div aria-hidden className="relative">
      <div className="absolute -top-10 -right-24 hidden size-[420px] rounded-full bg-linear-to-br from-accent-300 via-accent-400 to-primary-500 opacity-90 lg:block" />
      <div className="relative rounded-xl border border-border bg-surface p-5 shadow-md">
        <div className="flex items-center justify-between">
          <div>
            <p className="text-xs text-fg-muted">Contoh tampilan</p>
            <p className="font-display text-base font-semibold text-fg">
              Ringkasan audit
            </p>
          </div>
          <span className="rounded-full bg-primary-50 px-3 py-1 text-xs font-medium text-primary-700">
            Tahunan
          </span>
        </div>
        <div className="mt-5 flex h-36 items-end gap-3">
          {bars.map((height, index) => (
            <div
              key={index}
              style={{ height: `${height}%` }}
              className={
                index === 3
                  ? "flex-1 rounded-full bg-primary-500"
                  : "flex-1 rounded-full bg-primary-100"
              }
            />
          ))}
        </div>
        <div className="mt-5 grid grid-cols-3 gap-3">
          {["Mutakhir", "Menunggu", "Terlambat"].map((label, index) => (
            <div key={label} className="rounded-lg bg-bg p-3">
              <p className="text-xs text-fg-secondary">{label}</p>
              <div
                className={
                  index === 0
                    ? "mt-2 h-2 w-3/4 rounded-full bg-success-fg"
                    : index === 1
                      ? "mt-2 h-2 w-1/2 rounded-full bg-accent-300"
                      : "mt-2 h-2 w-1/4 rounded-full bg-danger-fg"
                }
              />
            </div>
          ))}
        </div>
      </div>
      <div className="absolute -bottom-6 -left-6 hidden items-center gap-3 rounded-lg border border-border bg-surface px-4 py-3 shadow-md sm:flex">
        <span className="inline-flex size-9 items-center justify-center rounded-full bg-primary-50 text-primary-600">
          <CheckCircle2 className="size-5" />
        </span>
        <span className="text-sm font-medium text-fg">Metadata lengkap</span>
      </div>
    </div>
  );
}

function SummaryStrip() {
  const summary = usePublicSummary();
  const items: Array<{
    icon: LucideIcon;
    label: string;
    value: string | null;
  }> = [
    {
      icon: Database,
      label: "Dataset di katalog",
      value:
        summary.status === "ready"
          ? formatNumber(summary.data.datasetCount)
          : null,
    },
    {
      icon: Landmark,
      label: "OPD penyedia data",
      value:
        summary.status === "ready"
          ? formatNumber(summary.data.organizationCount)
          : null,
    },
    {
      icon: CalendarClock,
      label: "Rentang tahun",
      value:
        summary.status === "ready"
          ? `${summary.data.yearMin}–${summary.data.yearMax}`
          : null,
    },
    {
      icon: KeyRound,
      label: "Akses rinci",
      value: "Perlu login",
    },
  ];

  return (
    <section
      id="ringkasan"
      aria-labelledby="ringkasan-judul"
      className="scroll-mt-20"
    >
      <div className="mx-auto max-w-content px-4 md:px-6">
        <div className="flex flex-col gap-1 md:flex-row md:items-end md:justify-between">
          <div>
            <p className="text-sm font-semibold text-primary-600">
              Ringkasan data publik
            </p>
            <h2 id="ringkasan-judul" className="mt-1 text-xl text-fg">
              Gambaran umum katalog Satu Data
            </h2>
          </div>
          <p className="max-w-md text-sm text-fg-secondary">
            Angka agregat dari katalog portal yang sudah publik. Skor dan temuan
            audit per dataset hanya tersedia setelah masuk.
          </p>
        </div>

        <div
          className="mt-6 grid grid-cols-2 gap-3 rounded-xl border border-border bg-surface p-3 shadow-sm lg:grid-cols-4"
          aria-busy={summary.status === "loading" || undefined}
        >
          {items.map(({ icon: Icon, label, value }) => (
            <div key={label} className="flex items-center gap-3 rounded-lg p-3">
              <span className="inline-flex size-11 shrink-0 items-center justify-center rounded-full bg-primary-50 text-primary-600">
                <Icon aria-hidden className="size-5" />
              </span>
              <div className="min-w-0">
                {summary.status === "loading" && value === null ? (
                  <Skeleton className="h-7 w-16" />
                ) : (
                  <p className="font-display text-lg font-semibold tabular text-fg">
                    {value ?? "—"}
                  </p>
                )}
                <p className="text-xs text-fg-secondary">{label}</p>
              </div>
            </div>
          ))}
        </div>
        {summary.status === "unavailable" && (
          <p className="mt-3 text-sm text-fg-secondary">
            Ringkasan belum tersedia: katalog portal belum disinkronkan.
          </p>
        )}
      </div>
    </section>
  );
}

export default function LandingPage() {
  return (
    <div className="min-h-screen overflow-x-clip bg-bg">
      <a
        href="#konten"
        className="sr-only z-50 rounded-md bg-surface px-4 py-2 text-sm text-primary-600 focus:not-sr-only focus:fixed focus:top-2 focus:left-2"
      >
        Lewati ke konten
      </a>
      <PublicHeader />

      <main id="konten">
        {/* Hero */}
        <section className="mx-auto grid max-w-content items-center gap-12 px-4 pt-12 pb-16 md:px-6 lg:grid-cols-2 lg:pt-20 lg:pb-24">
          <div>
            <h1 className="font-display text-[2.25rem] leading-tight font-bold text-fg md:text-[3rem]">
              Data sektoral yang{" "}
              <span className="text-primary-600">lengkap, mutakhir,</span> dan
              siap dianalisis.
            </h1>
            <p className="mt-5 max-w-lg text-base text-fg-secondary">
              SIMDATA membaca katalog publik portal Satu Data, lalu menilai
              kelengkapan metadata, kemutakhiran sesuai jadwal rilis, dan
              kesiapan data untuk analisis.
            </p>
            <div className="mt-8 flex flex-wrap items-center gap-3">
              <a
                href="#ringkasan"
                className="inline-flex min-h-12 items-center gap-3 rounded-full bg-primary-600 py-1.5 pr-1.5 pl-6 text-sm font-medium text-white hover:bg-primary-700"
              >
                Lihat ringkasan data
                <span className="inline-flex size-9 items-center justify-center rounded-full bg-white text-primary-600">
                  <ArrowRight aria-hidden className="size-4" />
                </span>
              </a>
              <Link
                to="/masuk"
                className="inline-flex min-h-12 items-center rounded-full px-5 text-sm font-medium text-fg hover:bg-primary-50"
              >
                Masuk sebagai walidata
              </Link>
            </div>
          </div>
          <HeroPreview />
        </section>

        {/* Fitur */}
        <section
          aria-label="Fitur utama"
          className="mx-auto max-w-content px-4 pb-16 md:px-6"
        >
          <ul className="grid gap-6 md:grid-cols-3 md:gap-0 md:divide-x md:divide-border">
            {features.map(({ icon: Icon, title, body }) => (
              <li key={title} className="flex gap-4 md:px-6 md:first:pl-0">
                <span className="inline-flex size-11 shrink-0 items-center justify-center rounded-lg border border-primary-100 bg-surface text-primary-600">
                  <Icon aria-hidden className="size-5" />
                </span>
                <div>
                  <h3 className="text-base text-fg">{title}</h3>
                  <p className="mt-1 text-sm text-fg-secondary">{body}</p>
                </div>
              </li>
            ))}
          </ul>
        </section>

        <SummaryStrip />

        {/* Tentang */}
        <section
          id="tentang"
          aria-labelledby="tentang-judul"
          className="mx-auto mt-20 max-w-content scroll-mt-20 px-4 md:px-6"
        >
          <div className="grid gap-8 rounded-xl border border-border bg-surface p-6 shadow-sm md:p-10 lg:grid-cols-2">
            <div>
              <p className="text-sm font-semibold text-primary-600">
                Tentang SIMDATA
              </p>
              <h2
                id="tentang-judul"
                className="mt-1 text-xl text-fg md:text-2xl"
              >
                Portal menampilkan data.{" "}
                <span className="text-primary-600">
                  SIMDATA memeriksa data.
                </span>
              </h2>
              <p className="mt-4 text-sm text-fg-secondary">
                SIMDATA bekerja hanya-baca di atas portal Satu Data. Tidak
                menyimpan ulang data untuk publik dan tidak menulis apa pun ke
                portal. Hasilnya dipakai walidata Diskominfo untuk menentukan
                dataset mana yang perlu diperbaiki lebih dulu.
              </p>
              <ul className="mt-6 grid gap-3 sm:grid-cols-2">
                {[
                  "Hanya data publik",
                  "Tanpa data pribadi",
                  "Penilaian sesuai jadwal rilis",
                  "Daftar perbaikan per OPD",
                ].map((item) => (
                  <li
                    key={item}
                    className="flex items-center gap-2 text-sm text-fg"
                  >
                    <CheckCircle2
                      aria-hidden
                      className="size-5 shrink-0 text-primary-600"
                    />
                    {item}
                  </li>
                ))}
              </ul>
            </div>
            <div className="grid content-center gap-3 rounded-lg bg-bg p-4 sm:grid-cols-2">
              <div className="rounded-lg bg-surface p-5">
                <p className="text-sm font-semibold text-fg">Admin</p>
                <p className="mt-1 text-sm text-fg-secondary">
                  Menjalankan sinkronisasi dan audit, menyetujui akun baru.
                </p>
              </div>
              <div className="rounded-lg bg-surface p-5">
                <p className="text-sm font-semibold text-fg">Viewer</p>
                <p className="mt-1 text-sm text-fg-secondary">
                  Melihat skor, status, dan temuan audit tanpa bisa mengubah.
                </p>
              </div>
            </div>
          </div>
        </section>

        {/* Alur akses */}
        <section
          id="akses"
          aria-labelledby="akses-judul"
          className="mx-auto mt-20 max-w-content scroll-mt-20 px-4 md:px-6"
        >
          <p className="text-sm font-semibold text-primary-600">Alur akses</p>
          <h2 id="akses-judul" className="mt-1 text-xl text-fg">
            Data rinci hanya untuk akun terverifikasi
          </h2>
          <ol className="mt-6 grid gap-4 md:grid-cols-3">
            {accessSteps.map(({ icon: Icon, title, body }, index) => (
              <li
                key={title}
                className="rounded-xl border border-border bg-surface p-6 shadow-sm"
              >
                <div className="flex items-center justify-between">
                  <span className="inline-flex size-11 items-center justify-center rounded-full bg-primary-50 text-primary-600">
                    <Icon aria-hidden className="size-5" />
                  </span>
                  <span
                    aria-hidden
                    className="font-display text-2xl font-bold text-primary-100"
                  >
                    0{index + 1}
                  </span>
                </div>
                <h3 className="mt-4 text-base text-fg">{title}</h3>
                <p className="mt-1 text-sm text-fg-secondary">{body}</p>
              </li>
            ))}
          </ol>
        </section>

        {/* Ajakan */}
        <section className="mx-auto mt-20 max-w-content px-4 md:px-6">
          <div className="relative overflow-hidden rounded-xl bg-primary-600 p-8 md:p-12">
            <div
              aria-hidden
              className="absolute -top-20 -right-20 size-72 rounded-full bg-primary-700"
            />
            <div className="relative max-w-xl">
              <h2 className="text-xl text-white md:text-2xl">
                Walidata atau petugas OPD? Ajukan akun Anda.
              </h2>
              <p className="mt-2 text-sm text-white">
                Akun aktif setelah disetujui Admin Diskominfo.
              </p>
              <Link
                to="/daftar"
                className="mt-6 inline-flex min-h-12 items-center gap-3 rounded-full bg-white py-1.5 pr-1.5 pl-6 text-sm font-medium text-primary-700 hover:bg-primary-50"
              >
                Ajukan akun
                <span className="inline-flex size-9 items-center justify-center rounded-full bg-primary-600 text-white">
                  <ArrowRight aria-hidden className="size-4" />
                </span>
              </Link>
            </div>
          </div>
        </section>
      </main>

      <footer className="mt-20 bg-ink-900">
        <div className="mx-auto flex max-w-content flex-col gap-4 px-4 py-10 md:flex-row md:items-center md:justify-between md:px-6">
          <BrandMark />
          <p className="text-sm text-primary-100">
            Prototipe audit data sektoral · Diskominfo Kabupaten Pekalongan
          </p>
        </div>
      </footer>
    </div>
  );
}
