import type { ButtonHTMLAttributes, ReactNode } from "react";
import { Loader2 } from "lucide-react";
import { cn } from "../../lib/cn";

export type ButtonVariant = "primary" | "secondary" | "ghost" | "danger";

const variantClasses: Record<ButtonVariant, string> = {
  primary:
    "bg-primary-600 text-white hover:bg-primary-700 data-[force-hover]:bg-primary-700",
  secondary:
    "border border-border-strong bg-surface text-fg hover:bg-primary-50 data-[force-hover]:bg-primary-50",
  ghost:
    "bg-transparent text-primary-600 hover:bg-primary-50 data-[force-hover]:bg-primary-50",
  danger:
    "bg-danger-fg text-white hover:bg-danger-hover data-[force-hover]:bg-danger-hover",
};

interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: ButtonVariant;
  loading?: boolean;
  icon?: ReactNode;
  /** Hanya untuk dokumentasi styleguide: tampilkan gaya hover secara statis. */
  forceHover?: boolean;
}

export function Button({
  variant = "primary",
  loading = false,
  icon,
  forceHover,
  disabled,
  className,
  children,
  ...props
}: ButtonProps) {
  return (
    <button
      type="button"
      disabled={disabled || loading}
      aria-busy={loading || undefined}
      data-force-hover={forceHover || undefined}
      className={cn(
        "inline-flex min-h-11 items-center justify-center gap-2 rounded-md px-4 text-sm font-medium whitespace-nowrap",
        "transition-colors duration-150 disabled:cursor-not-allowed disabled:opacity-50",
        variantClasses[variant],
        className,
      )}
      {...props}
    >
      {loading ? <Loader2 aria-hidden className="size-4 animate-spin" /> : icon}
      {children}
    </button>
  );
}
