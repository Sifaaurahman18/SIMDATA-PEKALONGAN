import { Database } from "lucide-react";
import { useOutletContext } from "react-router-dom";
import type { CurrentUser } from "../../components/auth/RequireAuth";
import { Card } from "../../components/ui/Card";
import { EmptyState } from "../../components/ui/StateMessage";

export default function DatasetPage() {
  const user = useOutletContext<CurrentUser>();
  const scope =
    user.role === "pengelola"
      ? `Dataset milik ${user.unit}`
      : "Semua dataset dari portal";

  return (
    <div className="flex flex-col gap-6">
      <div>
        <h2 className="text-xl text-fg">{scope}</h2>
        <p className="mt-1 max-w-prose text-base text-fg-secondary">
          {user.role === "pengelola"
            ? "Hanya dataset OPD Anda yang tampil di sini."
            : "Daftar dataset beserta skor dan status kemutakhiran."}
        </p>
      </div>
      <Card>
        <EmptyState
          icon={Database}
          title="Belum ada dataset"
          description="Daftar dataset muncul setelah Admin menjalankan sinkronisasi portal."
        />
      </Card>
    </div>
  );
}
