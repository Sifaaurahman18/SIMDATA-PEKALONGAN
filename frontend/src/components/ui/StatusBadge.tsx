import type { LucideIcon } from "lucide-react";
import {
  AlertTriangle,
  CheckCircle2,
  Clock,
  MinusCircle,
  XCircle,
} from "lucide-react";
import { cn } from "../../lib/cn";

export type StatusKind =
  "healthy" | "pending" | "attention" | "late" | "unscheduled";

const config: Record<
  StatusKind,
  { label: string; icon: LucideIcon; classes: string }
> = {
  healthy: {
    label: "Mutakhir",
    icon: CheckCircle2,
    classes: "bg-success-bg text-success-fg",
  },
  pending: {
    label: "Menunggu",
    icon: Clock,
    classes: "bg-warning-bg text-warning-fg",
  },
  attention: {
    label: "Perlu perhatian",
    icon: AlertTriangle,
    classes: "bg-warning-bg text-warning-fg",
  },
  late: {
    label: "Terlambat",
    icon: XCircle,
    classes: "bg-danger-bg text-danger-fg",
  },
  unscheduled: {
    label: "Tidak terjadwal",
    icon: MinusCircle,
    classes: "bg-neutral-bg text-neutral-fg",
  },
};

interface StatusBadgeProps {
  status: StatusKind;
  /** Ganti teks bawaan, misalnya "Sehat". Status tetap disampaikan lewat teks + ikon. */
  label?: string;
}

export function StatusBadge({ status, label }: StatusBadgeProps) {
  const { label: defaultLabel, icon: Icon, classes } = config[status];
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-xs font-medium whitespace-nowrap",
        classes,
      )}
    >
      <Icon aria-hidden className="size-3.5" />
      {label ?? defaultLabel}
    </span>
  );
}
