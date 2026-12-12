import { Eye, EyeOff } from "lucide-react";
import type { InputHTMLAttributes } from "react";
import { useId, useState } from "react";
import { cn } from "../../lib/cn";

interface PasswordInputProps extends Omit<
  InputHTMLAttributes<HTMLInputElement>,
  "type"
> {
  label: string;
  hint?: string;
  error?: string;
}

/** Input kata sandi dengan tombol tampil/sembunyikan. */
export function PasswordInput({
  label,
  hint,
  error,
  className,
  ...props
}: PasswordInputProps) {
  const [visible, setVisible] = useState(false);
  const inputId = useId();
  const messageId = `${inputId}-message`;
  const message = error ?? hint;
  return (
    <div className="flex flex-col gap-1">
      <label htmlFor={inputId} className="text-sm font-medium text-fg">
        {label}
      </label>
      <div className="relative">
        <input
          id={inputId}
          type={visible ? "text" : "password"}
          aria-describedby={message ? messageId : undefined}
          aria-invalid={error ? true : undefined}
          autoCapitalize="none"
          spellCheck={false}
          className={cn(
            "block min-h-11 w-full rounded-md border border-border-strong bg-surface py-2 pr-12 pl-3 text-sm text-fg",
            "placeholder:text-fg-muted aria-[invalid=true]:border-danger-fg",
            className,
          )}
          {...props}
        />
        <button
          type="button"
          onClick={() => setVisible((v) => !v)}
          aria-label={
            visible ? "Sembunyikan kata sandi" : "Tampilkan kata sandi"
          }
          aria-pressed={visible}
          className="absolute top-0 right-0 inline-flex size-11 items-center justify-center rounded-md text-fg-secondary hover:text-fg"
        >
          {visible ? (
            <EyeOff aria-hidden className="size-4" />
          ) : (
            <Eye aria-hidden className="size-4" />
          )}
        </button>
      </div>
      {message && (
        <p
          id={messageId}
          className={cn(
            "text-xs",
            error ? "text-danger-fg" : "text-fg-secondary",
          )}
        >
          {message}
        </p>
      )}
    </div>
  );
}
