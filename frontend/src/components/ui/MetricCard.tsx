import { ArrowDownRight, ArrowUpRight } from "lucide-react";
import { cn } from "../../lib/cn";
import { Card } from "./Card";

interface MetricCardProps {
  label: string;
  value: string;
  /** Keterangan perubahan, misalnya "+12 dari bulan lalu". */
  change?: string;
  /** Arah perubahan menentukan ikon; 'good'/'bad' menentukan warna. */
  trend?: "up" | "down";
  tone?: "good" | "bad" | "neutral";
}

export function MetricCard({
  label,
  value,
  change,
  trend,
  tone = "neutral",
}: MetricCardProps) {
  const TrendIcon = trend === "down" ? ArrowDownRight : ArrowUpRight;
  return (
    <Card className="p-4">
      <p className="text-sm text-fg-secondary">{label}</p>
      <p className="mt-1 font-display text-2xl font-semibold tabular text-fg">
        {value}
      </p>
      {change && (
        <p
          className={cn(
            "mt-1 inline-flex items-center gap-1 text-xs",
            tone === "good" && "text-success-fg",
            tone === "bad" && "text-danger-fg",
            tone === "neutral" && "text-fg-muted",
          )}
        >
          {trend && <TrendIcon aria-hidden className="size-3.5" />}
          {change}
        </p>
      )}
    </Card>
  );
}
