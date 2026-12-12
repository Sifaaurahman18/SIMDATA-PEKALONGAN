import { Check, Info, X } from "lucide-react";
import { useEffect, useState } from "react";
import { Link, useOutletContext } from "react-router-dom";
import type { CurrentUser } from "../../components/auth/RequireAuth";
import { Card } from "../../components/ui/Card";
import { api } from "../../lib/api";
import { roleInfo } from "../../lib/roles";

function PendingCount() {
  const [count, setCount] = useState<number | null>(null);
  useEffect(() => {
    api
      .get<unknown[]>("/admin/users", { params: { status: "pending" } })
      .then(({ data }) => setCount(data.length))
      .catch(() => setCount(null));
  }, []);
  if (count === null) return null;
  return (
    <Link
      to="/app/pengguna"
      className="flex items-center justify-between gap-4 rounded-xl border border-border bg-surface p-5 shadow-sm hover:bg-primary-50"
    >
      <div>
        <p className="text-sm text-fg-secondary">Permohonan akun menunggu</p>
        <p className="font-display text-2xl font-semibold text-fg">{count}</p>
      </div>
      <span className="text-sm font-medium text-primary-600">
        {count > 0 ? "Tinjau sekarang" : "Lihat pengguna"}
      </span>
    </Link>
  );
}

export default function HomePage() {
  const user = useOutletContext<CurrentUser>();
  const info = roleInfo[user.role];

  return (
    <div className="flex flex-col gap-6">
      <div>
        <h2 className="text-xl text-fg">Selamat datang, {user.full_name}</h2>
        <p className="mt-1 max-w-prose text-base text-fg-secondary">
          {info.label} · {user.unit}. {info.summary}
        </p>
      </div>

      {user.role === "admin" && <PendingCount />}

      <Card className="p-6">
        <h3 className="text-lg text-fg">Akses akun Anda</h3>
        <div className="mt-4 grid gap-6 md:grid-cols-2">
          <div>
            <p className="text-sm font-semibold text-fg">Dapat dilakukan</p>
            <ul className="mt-2 flex flex-col gap-2">
              {info.can.map((item) => (
                <li key={item} className="flex gap-2 text-sm text-fg-secondary">
                  <Check
                    aria-hidden
                    className="mt-0.5 size-4 shrink-0 text-success-fg"
                  />
                  {item}
                </li>
              ))}
            </ul>
          </div>
          {info.cannot.length > 0 && (
            <div>
              <p className="text-sm font-semibold text-fg">
                Tidak tersedia untuk peran ini
              </p>
              <ul className="mt-2 flex flex-col gap-2">
                {info.cannot.map((item) => (
                  <li
                    key={item}
                    className="flex gap-2 text-sm text-fg-secondary"
                  >
                    <X
                      aria-hidden
                      className="mt-0.5 size-4 shrink-0 text-fg-muted"
                    />
                    {item}
                  </li>
                ))}
              </ul>
            </div>
          )}
        </div>
      </Card>

      <div className="flex gap-3 rounded-lg bg-primary-50 p-4 text-sm text-fg">
        <Info aria-hidden className="size-5 shrink-0 text-primary-600" />
        <p>
          Skor kualitas dan status kemutakhiran muncul di sini setelah data
          portal disinkronkan dan diaudit (Tahap 1–4).
        </p>
      </div>
    </div>
  );
}
