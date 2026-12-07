import type { LucideIcon } from "lucide-react";
import { AlertCircle, RotateCw } from "lucide-react";
import type { ReactNode } from "react";
import { Button } from "./Button";

interface EmptyStateProps {
  icon: LucideIcon;
  title: string;
  description: string;
  action?: ReactNode;
}

export function EmptyState({
  icon: Icon,
  title,
  description,
  action,
}: EmptyStateProps) {
  return (
    <div className="flex flex-col items-start gap-3 p-6">
      <span className="inline-flex size-10 items-center justify-center rounded-md bg-primary-50 text-primary-600">
        <Icon aria-hidden className="size-5" />
      </span>
      <div>
        <h3 className="text-base text-fg">{title}</h3>
        <p className="mt-1 max-w-prose text-sm text-fg-secondary">
          {description}
        </p>
      </div>
      {action}
    </div>
  );
}

interface ErrorStateProps {
  title: string;
  description: string;
  onRetry?: () => void;
}

export function ErrorState({ title, description, onRetry }: ErrorStateProps) {
  return (
    <div role="alert" className="flex flex-col items-start gap-3 p-6">
      <span className="inline-flex size-10 items-center justify-center rounded-md bg-danger-bg text-danger-fg">
        <AlertCircle aria-hidden className="size-5" />
      </span>
      <div>
        <h3 className="text-base text-fg">{title}</h3>
        <p className="mt-1 max-w-prose text-sm text-fg-secondary">
          {description}
        </p>
      </div>
      {onRetry && (
        <Button
          variant="secondary"
          icon={<RotateCw aria-hidden className="size-4" />}
          onClick={onRetry}
        >
          Coba lagi
        </Button>
      )}
    </div>
  );
}
