import type {
  InputHTMLAttributes,
  ReactNode,
  SelectHTMLAttributes,
} from "react";
import { useId } from "react";
import { ChevronDown, Search } from "lucide-react";
import { cn } from "../../lib/cn";

const controlClasses =
  "block min-h-11 w-full rounded-md border border-border-strong bg-surface px-3 text-sm text-fg " +
  "placeholder:text-fg-muted disabled:cursor-not-allowed disabled:bg-bg disabled:text-fg-secondary " +
  "aria-[invalid=true]:border-danger-fg";

interface FieldWrapperProps {
  label: string;
  hint?: string;
  error?: string;
  children: (ids: { inputId: string; describedBy?: string }) => ReactNode;
}

function FieldWrapper({ label, hint, error, children }: FieldWrapperProps) {
  const inputId = useId();
  const messageId = `${inputId}-message`;
  const message = error ?? hint;
  return (
    <div className="flex flex-col gap-1">
      <label htmlFor={inputId} className="text-sm font-medium text-fg">
        {label}
      </label>
      {children({ inputId, describedBy: message ? messageId : undefined })}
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

interface TextInputProps extends InputHTMLAttributes<HTMLInputElement> {
  label: string;
  hint?: string;
  error?: string;
}

export function TextInput({
  label,
  hint,
  error,
  className,
  ...props
}: TextInputProps) {
  return (
    <FieldWrapper label={label} hint={hint} error={error}>
      {({ inputId, describedBy }) => (
        <input
          id={inputId}
          aria-describedby={describedBy}
          aria-invalid={error ? true : undefined}
          className={cn(controlClasses, className)}
          {...props}
        />
      )}
    </FieldWrapper>
  );
}

interface SelectProps extends SelectHTMLAttributes<HTMLSelectElement> {
  label: string;
  hint?: string;
  options: Array<{ value: string; label: string }>;
}

export function Select({
  label,
  hint,
  options,
  className,
  ...props
}: SelectProps) {
  return (
    <FieldWrapper label={label} hint={hint}>
      {({ inputId, describedBy }) => (
        <div className="relative">
          <select
            id={inputId}
            aria-describedby={describedBy}
            className={cn(controlClasses, "appearance-none pr-10", className)}
            {...props}
          >
            {options.map((option) => (
              <option key={option.value} value={option.value}>
                {option.label}
              </option>
            ))}
          </select>
          <ChevronDown
            aria-hidden
            className="pointer-events-none absolute top-1/2 right-3 size-4 -translate-y-1/2 text-fg-secondary"
          />
        </div>
      )}
    </FieldWrapper>
  );
}

interface SearchInputProps extends InputHTMLAttributes<HTMLInputElement> {
  /** Label untuk pembaca layar; tidak ditampilkan. */
  label: string;
}

export function SearchInput({ label, className, ...props }: SearchInputProps) {
  return (
    <div className="relative">
      <Search
        aria-hidden
        className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-fg-secondary"
      />
      <input
        type="search"
        aria-label={label}
        className={cn(controlClasses, "pl-9", className)}
        {...props}
      />
    </div>
  );
}
