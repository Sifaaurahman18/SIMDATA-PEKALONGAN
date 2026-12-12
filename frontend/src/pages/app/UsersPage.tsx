import { Check, UserCheck, UserX } from "lucide-react";
import { useCallback, useEffect, useState } from "react";
import { Button } from "../../components/ui/Button";
import { Card } from "../../components/ui/Card";
import { Select } from "../../components/ui/Field";
import { EmptyState, ErrorState } from "../../components/ui/StateMessage";
import { api } from "../../lib/api";

interface PendingUser {
  id: number;
  full_name: string;
  email: string;
  unit: string;
}

const roleOptions = [
  { value: "pengelola", label: "Pengelola Data OPD" },
  { value: "viewer", label: "Viewer" },
];

export default function UsersPage() {
  const [users, setUsers] = useState<PendingUser[] | null>(null);
  const [failed, setFailed] = useState(false);
  const [busyId, setBusyId] = useState<number | null>(null);
  const [roles, setRoles] = useState<Record<number, string>>({});

  const load = useCallback(() => {
    api
      .get<PendingUser[]>("/admin/users", { params: { status: "pending" } })
      .then(({ data }) => {
        setFailed(false);
        setUsers(data);
      })
      .catch(() => setFailed(true));
  }, []);

  useEffect(load, [load]);

  async function act(id: number, action: "approve" | "disable") {
    setBusyId(id);
    try {
      await api.post(
        `/admin/users/${id}/${action}`,
        action === "approve" ? { role: roles[id] ?? "pengelola" } : undefined,
      );
      load();
    } catch {
      setFailed(true);
    } finally {
      setBusyId(null);
    }
  }

  return (
    <div className="flex flex-col gap-6">
      <div>
        <h2 className="text-xl text-fg">Persetujuan akun</h2>
        <p className="mt-1 max-w-prose text-base text-fg-secondary">
          Pilih peran saat menyetujui. Pengelola Data OPD hanya melihat dataset
          dari unit kerjanya.
        </p>
      </div>
      <Card className="p-0">
        {failed ? (
          <ErrorState
            title="Daftar tidak dapat dimuat"
            description="Coba lagi beberapa saat lagi."
            onRetry={load}
          />
        ) : users === null ? (
          <p className="p-6 text-sm text-fg-secondary">Memuat…</p>
        ) : users.length === 0 ? (
          <EmptyState
            icon={Check}
            title="Tidak ada permohonan"
            description="Semua permohonan akun sudah ditinjau."
          />
        ) : (
          <ul className="divide-y divide-border">
            {users.map((u) => (
              <li
                key={u.id}
                className="flex flex-wrap items-end gap-3 px-6 py-4"
              >
                <div className="min-w-0 flex-1 basis-56">
                  <p className="truncate text-base text-fg">{u.full_name}</p>
                  <p className="truncate text-sm text-fg-secondary">
                    {u.email} · {u.unit}
                  </p>
                </div>
                <div className="w-56">
                  <Select
                    label="Peran"
                    options={roleOptions}
                    value={roles[u.id] ?? "pengelola"}
                    onChange={(e) =>
                      setRoles((prev) => ({ ...prev, [u.id]: e.target.value }))
                    }
                  />
                </div>
                <Button
                  icon={<UserCheck aria-hidden className="size-4" />}
                  loading={busyId === u.id}
                  onClick={() => act(u.id, "approve")}
                >
                  Setujui
                </Button>
                <Button
                  variant="secondary"
                  icon={<UserX aria-hidden className="size-4" />}
                  disabled={busyId === u.id}
                  onClick={() => act(u.id, "disable")}
                >
                  Tolak
                </Button>
              </li>
            ))}
          </ul>
        )}
      </Card>
    </div>
  );
}
