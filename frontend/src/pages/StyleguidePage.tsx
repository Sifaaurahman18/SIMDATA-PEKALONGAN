import {
  FolderSearch,
  LayoutTemplate,
  ListChecks,
  MousePointerClick,
  Palette,
  RefreshCw,
  Table2,
  TextCursorInput,
  Type,
  Gauge,
  Tag,
} from "lucide-react";
import type { ReactNode } from "react";
import { useState } from "react";
import { useLocation } from "react-router-dom";
import { AppShell, type NavItem } from "../components/layout/AppShell";
import { Button, type ButtonVariant } from "../components/ui/Button";
import { Card } from "../components/ui/Card";
import { DataTable, type Column } from "../components/ui/DataTable";
import { SearchInput, Select, TextInput } from "../components/ui/Field";
import { MetricCard } from "../components/ui/MetricCard";
import { Skeleton } from "../components/ui/Skeleton";
import { EmptyState, ErrorState } from "../components/ui/StateMessage";
import { StatusBadge, type StatusKind } from "../components/ui/StatusBadge";
import { contrastRatio, readToken } from "../lib/contrast";
import { formatNumber, formatPercent } from "../lib/format";

const sections = [
  { id: "warna", label: "Warna", icon: Palette },
  { id: "tipografi", label: "Tipografi", icon: Type },
  { id: "tombol", label: "Tombol", icon: MousePointerClick },
  { id: "badge", label: "Badge status", icon: Tag },
  { id: "metrik", label: "Kartu metrik", icon: Gauge },
  { id: "formulir", label: "Formulir", icon: TextCursorInput },
  { id: "tabel", label: "Tabel", icon: Table2 },
  { id: "keadaan", label: "Keadaan halaman", icon: ListChecks },
  { id: "layout", label: "Layout", icon: LayoutTemplate },
];

/* ---------- Palet ---------- */

const paletteGroups: Array<{ title: string; tokens: string[] }> = [
  { title: "Identitas", tokens: ["ink-900", "ink-800", "ink-700"] },
  {
    title: "Primer",
    tokens: [
      "primary-700",
      "primary-600",
      "primary-500",
      "primary-100",
      "primary-50",
    ],
  },
  {
    title: "Netral",
    tokens: [
      "bg",
      "surface",
      "border",
      "border-strong",
      "fg",
      "fg-secondary",
      "fg-muted",
    ],
  },
  {
    title: "Status",
    tokens: [
      "success-fg",
      "success-bg",
      "warning-fg",
      "warning-bg",
      "danger-fg",
      "danger-bg",
      "neutral-fg",
      "neutral-bg",
    ],
  },
  {
    title: "Grafik kategorikal",
    tokens: ["chart-1", "chart-2", "chart-3", "chart-4", "chart-5"],
  },
  {
    title: "Grafik berurutan",
    tokens: ["seq-1", "seq-2", "seq-3", "seq-4", "seq-5", "seq-6"],
  },
];

/** Pasangan teks/latar yang dipakai di UI. Minimum: 4,5 (teks) atau 3,0 (elemen grafis). */
const contrastPairs: Array<{
  fg: string;
  bg: string;
  usage: string;
  min: number;
}> = [
  { fg: "fg", bg: "surface", usage: "Teks utama di kartu/tabel", min: 4.5 },
  { fg: "fg", bg: "bg", usage: "Teks utama di latar halaman", min: 4.5 },
  { fg: "fg", bg: "primary-50", usage: "Teks di baris terpilih", min: 4.5 },
  { fg: "fg-secondary", bg: "surface", usage: "Teks sekunder", min: 4.5 },
  {
    fg: "fg-secondary",
    bg: "bg",
    usage: "Teks sekunder di latar halaman",
    min: 4.5,
  },
  {
    fg: "fg-muted",
    bg: "surface",
    usage: "Teks redup (hanya di surface)",
    min: 4.5,
  },
  { fg: "primary-600", bg: "surface", usage: "Tautan, tombol ghost", min: 4.5 },
  { fg: "white", bg: "primary-600", usage: "Tombol primary", min: 4.5 },
  { fg: "white", bg: "primary-700", usage: "Tombol primary (hover)", min: 4.5 },
  { fg: "white", bg: "danger-fg", usage: "Tombol danger", min: 4.5 },
  { fg: "white", bg: "ink-900", usage: "Footer, panel autentikasi", min: 4.5 },
  {
    fg: "primary-100",
    bg: "ink-900",
    usage: "Teks sekunder di panel gelap",
    min: 4.5,
  },
  {
    fg: "primary-500",
    bg: "ink-900",
    usage: "Aksen oranye di panel gelap",
    min: 4.5,
  },
  { fg: "primary-700", bg: "primary-50", usage: "Label pil oranye", min: 4.5 },
  { fg: "white", bg: "ink-800", usage: "Elemen di panel gelap", min: 4.5 },
  { fg: "success-fg", bg: "success-bg", usage: "Badge Mutakhir", min: 4.5 },
  { fg: "warning-fg", bg: "warning-bg", usage: "Badge Menunggu", min: 4.5 },
  { fg: "danger-fg", bg: "danger-bg", usage: "Badge Terlambat", min: 4.5 },
  {
    fg: "neutral-fg",
    bg: "neutral-bg",
    usage: "Badge Tidak terjadwal",
    min: 4.5,
  },
  {
    fg: "border-strong",
    bg: "surface",
    usage: "Garis tepi input (grafis)",
    min: 3,
  },
  { fg: "primary-500", bg: "surface", usage: "Cincin fokus (grafis)", min: 3 },
  {
    fg: "primary-500",
    bg: "ink-900",
    usage: "Cincin fokus di panel gelap (grafis)",
    min: 3,
  },
];

/** Membaca nilai token sekali saat komponen dibuat (CSS sudah dimuat sebelum render). */
function useTokenValues(names: string[]): Record<string, string> {
  const [values] = useState<Record<string, string>>(() =>
    Object.fromEntries(names.map((name) => [name, readToken(name)])),
  );
  return values;
}

function Section({
  id,
  title,
  description,
  children,
}: {
  id: string;
  title: string;
  description?: string;
  children: ReactNode;
}) {
  return (
    <section
      id={id}
      aria-labelledby={`${id}-judul`}
      className="scroll-mt-20 border-b border-border py-8 first:pt-0 last:border-b-0"
    >
      <h2 id={`${id}-judul`} className="text-lg text-fg">
        {title}
      </h2>
      {description && (
        <p className="mt-1 max-w-prose text-sm text-fg-secondary">
          {description}
        </p>
      )}
      <div className="mt-4">{children}</div>
    </section>
  );
}

function ColorSection() {
  const allTokens = [
    ...new Set([
      ...paletteGroups.flatMap((group) => group.tokens),
      ...contrastPairs.flatMap((pair) => [pair.fg, pair.bg]),
    ]),
  ];
  const values = useTokenValues(allTokens);

  return (
    <Section
      id="warna"
      title="Palet warna"
      description="Nilai hex dan rasio kontras dibaca langsung dari token CSS, sehingga halaman ini selalu sama dengan kode."
    >
      <div className="flex flex-col gap-6">
        {paletteGroups.map((group) => (
          <div key={group.title}>
            <h3 className="text-sm text-fg-secondary">{group.title}</h3>
            <ul className="mt-2 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5">
              {group.tokens.map((token) => (
                <li
                  key={token}
                  className="overflow-hidden rounded-md border border-border bg-surface"
                >
                  <div
                    className="h-12"
                    style={{ backgroundColor: `var(--color-${token})` }}
                  />
                  <div className="px-3 py-2">
                    <p className="text-sm font-medium text-fg">{token}</p>
                    <p className="text-xs text-fg-muted uppercase tabular">
                      {values[token] ?? "…"}
                    </p>
                  </div>
                </li>
              ))}
            </ul>
          </div>
        ))}

        <div>
          <h3 className="text-sm text-fg-secondary">
            Rasio kontras (WCAG 2.1 AA)
          </h3>
          <div className="mt-2 overflow-x-auto rounded-lg border border-border bg-surface">
            <table className="w-full min-w-[560px] text-sm">
              <thead>
                <tr className="border-b border-border text-left text-xs text-fg-secondary">
                  <th scope="col" className="px-4 py-2 font-semibold">
                    Contoh
                  </th>
                  <th scope="col" className="px-4 py-2 font-semibold">
                    Teks / latar
                  </th>
                  <th scope="col" className="px-4 py-2 font-semibold">
                    Pemakaian
                  </th>
                  <th
                    scope="col"
                    className="px-4 py-2 text-right font-semibold"
                  >
                    Rasio
                  </th>
                  <th scope="col" className="px-4 py-2 font-semibold">
                    Hasil
                  </th>
                </tr>
              </thead>
              <tbody>
                {contrastPairs.map((pair) => {
                  const fg = values[pair.fg];
                  const bg = values[pair.bg];
                  const ratio = fg && bg ? contrastRatio(fg, bg) : undefined;
                  const passed = ratio !== undefined && ratio >= pair.min;
                  return (
                    <tr
                      key={`${pair.fg}-${pair.bg}`}
                      className="border-b border-border last:border-b-0"
                    >
                      <td className="px-4 py-2">
                        <span
                          className="inline-flex rounded-sm px-2 py-0.5 text-sm font-medium whitespace-nowrap"
                          style={{
                            color: `var(--color-${pair.fg})`,
                            backgroundColor: `var(--color-${pair.bg})`,
                          }}
                        >
                          Aa 2.062
                        </span>
                      </td>
                      <td className="px-4 py-2 text-fg">
                        {pair.fg} / {pair.bg}
                      </td>
                      <td className="px-4 py-2 text-fg-secondary">
                        {pair.usage}
                      </td>
                      <td className="px-4 py-2 text-right tabular text-fg">
                        {ratio === undefined
                          ? "…"
                          : `${formatNumber(ratio, 2)}:1`}
                      </td>
                      <td className="px-4 py-2">
                        {ratio !== undefined && (
                          <StatusBadge
                            status={passed ? "healthy" : "late"}
                            label={
                              passed
                                ? `Lolos (≥${formatNumber(pair.min, 1)})`
                                : "Tidak lolos"
                            }
                          />
                        )}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </Section>
  );
}

/* ---------- Tipografi ---------- */

const typeScale = [
  {
    className: "text-2xl font-display font-bold",
    size: "30px",
    usage: "Judul halaman besar (Plus Jakarta Sans 700)",
  },
  {
    className: "text-xl font-display font-semibold",
    size: "24px",
    usage: "Judul halaman (Plus Jakarta Sans 600)",
  },
  {
    className: "text-lg font-display font-semibold",
    size: "20px",
    usage: "Judul bagian",
  },
  { className: "text-base", size: "16px", usage: "Teks biasa (Inter 400)" },
  { className: "text-sm", size: "14px", usage: "Isi tabel, label, tombol" },
  {
    className: "text-xs",
    size: "12px",
    usage: "Keterangan, badge. Ukuran terkecil yang diizinkan",
  },
];

function TypographySection() {
  return (
    <Section
      id="tipografi"
      title="Skala tipografi"
      description="Judul: Plus Jakarta Sans. Isi: Inter. Line-height 1,5. Font dimuat lokal lewat @fontsource."
    >
      <Card className="divide-y divide-border">
        {typeScale.map((item) => (
          <div
            key={item.size}
            className="flex flex-col gap-1 px-4 py-3 sm:flex-row sm:items-baseline sm:gap-6"
          >
            <span className="w-14 shrink-0 text-xs text-fg-muted tabular">
              {item.size}
            </span>
            <div className="min-w-0">
              <p className={`${item.className} text-fg`}>
                Jumlah Penduduk Menurut Kecamatan
              </p>
              <p className="text-xs text-fg-muted">{item.usage}</p>
            </div>
          </div>
        ))}
        <div className="px-4 py-3 text-sm text-fg-secondary">
          Angka memakai <code className="text-fg">tabular-nums</code> dan format
          Indonesia:{" "}
          <span className="tabular text-fg">{formatNumber(2062)}</span> dataset,{" "}
          <span className="tabular text-fg">{formatPercent(0.453)}</span>{" "}
          metadata lengkap.
        </div>
      </Card>
    </Section>
  );
}

/* ---------- Tombol ---------- */

const buttonVariants: Array<{ variant: ButtonVariant; label: string }> = [
  { variant: "primary", label: "Jalankan audit" },
  { variant: "secondary", label: "Ekspor CSV" },
  { variant: "ghost", label: "Lihat detail" },
  { variant: "danger", label: "Hapus hasil" },
];

function ButtonSection() {
  return (
    <Section
      id="tombol"
      title="Tombol"
      description="Satu tombol primary per area. Danger hanya untuk tindakan yang tidak bisa dibatalkan. Tinggi minimum 44px."
    >
      <Card className="overflow-x-auto">
        <table className="w-full min-w-[640px] text-sm">
          <thead>
            <tr className="border-b border-border text-left text-xs text-fg-secondary">
              <th scope="col" className="px-4 py-2 font-semibold">
                Varian
              </th>
              <th scope="col" className="px-4 py-2 font-semibold">
                Normal
              </th>
              <th scope="col" className="px-4 py-2 font-semibold">
                Hover
              </th>
              <th scope="col" className="px-4 py-2 font-semibold">
                Disabled
              </th>
              <th scope="col" className="px-4 py-2 font-semibold">
                Loading
              </th>
            </tr>
          </thead>
          <tbody>
            {buttonVariants.map(({ variant, label }) => (
              <tr
                key={variant}
                className="border-b border-border last:border-b-0"
              >
                <th
                  scope="row"
                  className="px-4 py-3 text-left font-medium text-fg"
                >
                  {variant}
                </th>
                <td className="px-4 py-3">
                  <Button variant={variant}>{label}</Button>
                </td>
                <td className="px-4 py-3">
                  <Button variant={variant} forceHover>
                    {label}
                  </Button>
                </td>
                <td className="px-4 py-3">
                  <Button variant={variant} disabled>
                    {label}
                  </Button>
                </td>
                <td className="px-4 py-3">
                  <Button variant={variant} loading>
                    Memproses…
                  </Button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </Card>
    </Section>
  );
}

/* ---------- Badge ---------- */

function BadgeSection() {
  const statuses: Array<{ status: StatusKind; meaning: string }> = [
    { status: "healthy", meaning: "Sehat / mutakhir sesuai jadwal rilis" },
    {
      status: "pending",
      meaning: "Menunggu rilis berikutnya, masih dalam batas wajar",
    },
    { status: "attention", meaning: "Perlu perhatian (ikon AlertTriangle)" },
    { status: "late", meaning: "Bermasalah / melewati jadwal rilis" },
    { status: "unscheduled", meaning: "Tidak ada frekuensi rilis / netral" },
  ];
  return (
    <Section
      id="badge"
      title="Badge status"
      description="Status selalu berupa teks + ikon + warna. Jangan mengandalkan warna saja."
    >
      <Card className="divide-y divide-border">
        {statuses.map(({ status, meaning }) => (
          <div
            key={status}
            className="flex flex-wrap items-center gap-3 px-4 py-3"
          >
            <span className="w-36 shrink-0">
              <StatusBadge status={status} />
            </span>
            <span className="text-sm text-fg-secondary">{meaning}</span>
          </div>
        ))}
      </Card>
    </Section>
  );
}

/* ---------- Metrik ---------- */

function MetricSection() {
  return (
    <Section
      id="metrik"
      title="Kartu metrik"
      description="Angka contoh ilustrasi, bukan hasil audit portal."
    >
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <MetricCard
          label="Total Dataset"
          value={formatNumber(2062)}
          change="+14 sejak sinkronisasi terakhir"
          trend="up"
        />
        <MetricCard
          label="Metadata lengkap"
          value={formatPercent(0.453)}
          change="+2,1 poin dari bulan lalu"
          trend="up"
          tone="good"
        />
        <MetricCard
          label="Dataset terlambat"
          value={formatNumber(128)}
          change="+9 dari bulan lalu"
          trend="up"
          tone="bad"
        />
        <MetricCard
          label="Skor kesiapan rata-rata"
          value={formatNumber(71.4, 1)}
          change="Skala 0–100"
        />
      </div>
      <h3 className="mt-6 text-sm text-fg-secondary">
        Metrik kecil (2 kolom di HP)
      </h3>
      <div className="mt-2 grid grid-cols-2 gap-3 md:grid-cols-4">
        {[
          ["OPD", 42],
          ["Kecamatan", 19],
          ["Format CSV", 1318],
          ["Seri per tahun", 87],
        ].map(([label, value]) => (
          <Card key={label} className="p-3">
            <p className="text-xs text-fg-secondary">{label}</p>
            <p className="text-lg font-semibold tabular text-fg">
              {formatNumber(Number(value))}
            </p>
          </Card>
        ))}
      </div>
    </Section>
  );
}

/* ---------- Formulir ---------- */

function FormSection() {
  return (
    <Section id="formulir" title="Input teks, select, dan pencarian">
      <Card className="grid gap-4 p-4 md:grid-cols-2">
        <TextInput
          label="Nama dataset"
          placeholder="Contoh: Jumlah Penduduk Menurut Kecamatan"
          hint="Gunakan judul resmi seperti di portal."
        />
        <TextInput
          label="Tahun data"
          defaultValue="20244"
          error="Tahun harus 4 digit, misalnya 2024."
          inputMode="numeric"
        />
        <Select
          label="OPD"
          options={[
            { value: "", label: "Semua OPD" },
            { value: "dinkes", label: "Dinas Kesehatan" },
            {
              value: "disdukcapil",
              label: "Dinas Kependudukan dan Pencatatan Sipil",
            },
            { value: "dindikbud", label: "Dinas Pendidikan dan Kebudayaan" },
          ]}
        />
        <TextInput label="Kecamatan (nonaktif)" defaultValue="Kajen" disabled />
        <div className="md:col-span-2">
          <SearchInput
            label="Cari dataset"
            placeholder="Cari judul, OPD, atau kata kunci…"
          />
        </div>
      </Card>
    </Section>
  );
}

/* ---------- Tabel ---------- */

interface DatasetRow {
  id: string;
  title: string;
  organization: string;
  latestYear: number;
  status: StatusKind;
  score: number;
}

const sampleDatasets: DatasetRow[] = [
  {
    id: "1",
    title: "Jumlah Penduduk Menurut Kecamatan",
    organization: "Dinas Kependudukan dan Pencatatan Sipil",
    latestYear: 2024,
    status: "healthy",
    score: 92,
  },
  {
    id: "2",
    title: "Jumlah Tenaga Kesehatan per Puskesmas",
    organization: "Dinas Kesehatan",
    latestYear: 2023,
    status: "pending",
    score: 78,
  },
  {
    id: "3",
    title: "Luas Panen Padi Menurut Kecamatan",
    organization: "Dinas Pertanian dan Pangan",
    latestYear: 2021,
    status: "late",
    score: 54,
  },
  {
    id: "4",
    title: "Jumlah Sekolah Dasar Menurut Kecamatan",
    organization: "Dinas Pendidikan dan Kebudayaan",
    latestYear: 2024,
    status: "healthy",
    score: 88,
  },
  {
    id: "5",
    title: "Daftar Objek Wisata di Kecamatan Kajen",
    organization: "Dinas Pariwisata",
    latestYear: 2022,
    status: "unscheduled",
    score: 61,
  },
];

const datasetColumns: Array<Column<DatasetRow>> = [
  { key: "title", header: "Judul", render: (row) => row.title },
  {
    key: "organization",
    header: "OPD",
    render: (row) => (
      <span className="text-fg-secondary">{row.organization}</span>
    ),
  },
  {
    key: "latestYear",
    header: "Tahun Terakhir",
    numeric: true,
    render: (row) => row.latestYear,
  },
  {
    key: "status",
    header: "Status",
    render: (row) => <StatusBadge status={row.status} />,
  },
  {
    key: "score",
    header: "Skor",
    numeric: true,
    render: (row) => formatNumber(row.score),
  },
];

function TableSection() {
  return (
    <Section
      id="tabel"
      title="Tabel dataset"
      description="Contoh ilustrasi. Header sticky, zebra halus, angka rata kanan. Di bawah 768px berubah menjadi daftar kartu."
    >
      <DataTable
        caption="Contoh daftar dataset"
        columns={datasetColumns}
        rows={sampleDatasets}
        getRowKey={(row) => row.id}
        maxHeightClass="max-h-72"
      />
    </Section>
  );
}

/* ---------- Keadaan ---------- */

function StatesSection() {
  const [retrying, setRetrying] = useState(false);
  const retry = () => {
    setRetrying(true);
    window.setTimeout(() => setRetrying(false), 1200);
  };
  return (
    <Section id="keadaan" title="Loading, kosong, dan galat">
      <div className="grid gap-4 lg:grid-cols-3">
        <Card className="p-4">
          <p className="text-xs font-semibold text-fg-secondary">
            Skeleton loading
          </p>
          <div
            className="mt-3 flex flex-col gap-3"
            aria-busy="true"
            aria-label="Memuat data"
          >
            <Skeleton className="h-5 w-2/3" />
            <Skeleton className="h-4 w-full" />
            <Skeleton className="h-4 w-5/6" />
            <Skeleton className="h-4 w-1/2" />
          </div>
        </Card>
        <Card>
          <EmptyState
            icon={FolderSearch}
            title="Belum ada dataset"
            description="Katalog portal belum disinkronkan. Jalankan sinkronisasi untuk mengambil daftar dataset publik."
            action={
              <Button icon={<RefreshCw aria-hidden className="size-4" />}>
                Sinkronkan katalog
              </Button>
            }
          />
        </Card>
        <Card>
          {retrying ? (
            <div
              className="flex flex-col gap-3 p-6"
              aria-busy="true"
              aria-label="Memuat ulang"
            >
              <Skeleton className="size-10" />
              <Skeleton className="h-5 w-2/3" />
              <Skeleton className="h-4 w-full" />
            </div>
          ) : (
            <ErrorState
              title="Gagal memuat data dari portal"
              description="Portal tidak merespons dalam 20 detik. Periksa koneksi, lalu coba lagi."
              onRetry={retry}
            />
          )}
        </Card>
      </div>
    </Section>
  );
}

/* ---------- Layout ---------- */

function LayoutSection() {
  const rows = [
    [
      "≥1024px (laptop)",
      "Sidebar terang 248px berlabel, item aktif berupa pil oranye. Top bar putih 56px dengan border bawah.",
    ],
    [
      "768–1023px (tablet)",
      "Sidebar ikon 72px. Label muncul sebagai tooltip saat hover/fokus.",
    ],
    [
      "<768px (HP)",
      "Sidebar menjadi drawer dari tombol menu. Tutup dengan Esc, tombol ×, atau klik latar.",
    ],
  ];
  return (
    <Section
      id="layout"
      title="Kerangka layout"
      description="Halaman ini sendiri memakai kerangka tersebut. Ubah lebar jendela untuk melihat perilakunya. Lebar konten maksimal 1280px, spasi kelipatan 4px."
    >
      <Card className="divide-y divide-border">
        {rows.map(([width, behavior]) => (
          <div
            key={width}
            className="flex flex-col gap-1 px-4 py-3 sm:flex-row sm:gap-6"
          >
            <span className="w-44 shrink-0 text-sm font-medium text-fg">
              {width}
            </span>
            <span className="text-sm text-fg-secondary">{behavior}</span>
          </div>
        ))}
      </Card>
    </Section>
  );
}

export default function StyleguidePage() {
  const { hash } = useLocation();
  const activeId = hash.replace("#", "") || sections[0].id;
  const navItems: NavItem[] = sections.map((section) => ({
    label: section.label,
    href: `#${section.id}`,
    icon: section.icon,
    active: section.id === activeId,
  }));

  return (
    <AppShell
      title="Styleguide"
      navItems={navItems}
      topBarRight={
        <span className="hidden text-sm text-fg-secondary sm:inline">
          Design system v0.1
        </span>
      }
    >
      <div className="mb-8">
        <h2 className="text-xl text-fg">Design system SIMDATA Pekalongan</h2>
        <p className="mt-1 max-w-prose text-base text-fg-secondary">
          Acuan visual untuk semua halaman. Aturan lengkap ada di{" "}
          <code className="text-fg">docs/DESIGN.md</code>.
        </p>
      </div>
      <ColorSection />
      <TypographySection />
      <ButtonSection />
      <BadgeSection />
      <MetricSection />
      <FormSection />
      <TableSection />
      <StatesSection />
      <LayoutSection />
    </AppShell>
  );
}
