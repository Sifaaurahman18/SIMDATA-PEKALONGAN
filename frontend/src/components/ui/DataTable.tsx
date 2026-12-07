import type { ReactNode } from "react";
import { cn } from "../../lib/cn";

export interface Column<Row> {
  key: string;
  header: string;
  align?: "left" | "right";
  /** Nilai angka: rata kanan + tabular-nums. */
  numeric?: boolean;
  render: (row: Row) => ReactNode;
}

interface DataTableProps<Row> {
  caption: string;
  columns: Array<Column<Row>>;
  rows: Row[];
  getRowKey: (row: Row) => string;
  /** Tinggi maksimum area gulir agar header sticky terlihat. */
  maxHeightClass?: string;
}

/**
 * Tabel data. ≥768px: tabel dengan header sticky dan kolom pertama menempel saat digulir
 * horizontal. <768px: daftar kartu (kolom pertama menjadi judul kartu).
 */
export function DataTable<Row>({
  caption,
  columns,
  rows,
  getRowKey,
  maxHeightClass = "max-h-96",
}: DataTableProps<Row>) {
  const [first, ...rest] = columns;
  return (
    <>
      <div
        className={cn(
          "hidden overflow-auto rounded-lg border border-border bg-surface md:block",
          maxHeightClass,
        )}
      >
        <table className="w-full border-collapse text-sm">
          <caption className="sr-only">{caption}</caption>
          <thead>
            <tr>
              {columns.map((column, index) => (
                <th
                  key={column.key}
                  scope="col"
                  className={cn(
                    "sticky top-0 z-10 border-b border-border bg-surface px-4 py-3 text-xs font-semibold text-fg-secondary whitespace-nowrap",
                    column.numeric || column.align === "right"
                      ? "text-right"
                      : "text-left",
                    index === 0 && "left-0 z-20",
                  )}
                >
                  {column.header}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {rows.map((row) => (
              <tr
                key={getRowKey(row)}
                className="group even:bg-bg hover:bg-primary-50"
              >
                {columns.map((column, index) => (
                  <td
                    key={column.key}
                    className={cn(
                      "border-b border-border px-4 py-3 align-top text-fg",
                      column.numeric && "text-right tabular",
                      column.align === "right" && "text-right",
                      index === 0 &&
                        "sticky left-0 min-w-56 bg-surface font-medium group-even:bg-bg group-hover:bg-primary-50",
                    )}
                  >
                    {column.render(row)}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <ul aria-label={caption} className="flex flex-col gap-3 md:hidden">
        {rows.map((row) => (
          <li
            key={getRowKey(row)}
            className="rounded-lg border border-border bg-surface p-4"
          >
            <p className="text-sm font-semibold text-fg">{first.render(row)}</p>
            <dl className="mt-3 grid grid-cols-2 gap-x-4 gap-y-2 text-sm">
              {rest.map((column) => (
                <div key={column.key} className="flex flex-col">
                  <dt className="text-xs text-fg-secondary">{column.header}</dt>
                  <dd className={cn("text-fg", column.numeric && "tabular")}>
                    {column.render(row)}
                  </dd>
                </div>
              ))}
            </dl>
          </li>
        ))}
      </ul>
    </>
  );
}
