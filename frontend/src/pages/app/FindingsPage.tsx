import { ClipboardCheck } from "lucide-react";
import { useOutletContext } from "react-router-dom";
import type { CurrentUser } from "../../components/auth/RequireAuth";
import { Card } from "../../components/ui/Card";
import { EmptyState } from "../../components/ui/StateMessage";

export default function FindingsPage() {
  const user = useOutletContext<CurrentUser>();
  return (
    <div className="flex flex-col gap-6">
      <div>
        <h2 className="text-xl text-fg">Temuan & daftar perbaikan</h2>
        <p className="mt-1 max-w-prose text-base text-fg-secondary">
          {user.role === "pengelola"
            ? `Temuan audit dan tugas perbaikan untuk dataset ${user.unit}.`
            : "Temuan audit dan tugas perbaikan dari semua OPD."}
        </p>
      </div>
      <Card>
        <EmptyState
          icon={ClipboardCheck}
          title="Belum ada temuan"
          description="Temuan muncul setelah audit pertama dijalankan."
        />
      </Card>
    </div>
  );
}
