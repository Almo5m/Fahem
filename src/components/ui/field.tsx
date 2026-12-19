import type { InputHTMLAttributes } from "react";

interface FieldProps extends InputHTMLAttributes<HTMLInputElement> {
  label: string;
  hint?: string;
  error?: string;
}

/** The label is always visible and the error says how to fix the problem. */
export function Field({ label, hint, error, id, className = "", ...rest }: FieldProps) {
  const fieldId = id ?? `field-${rest.name}`;
  const messageId = `${fieldId}-message`;
  return (
    <div className="space-y-1.5">
      <label htmlFor={fieldId} className="block text-sm font-bold text-[var(--ink)]">
        {label}
      </label>
      <input
        id={fieldId}
        aria-invalid={error ? true : undefined}
        aria-describedby={error || hint ? messageId : undefined}
        className={`min-h-12 w-full rounded-2xl border bg-[var(--surface-strong)] px-4 text-base text-[var(--ink)] placeholder:text-[var(--ink-soft)] ${
          error ? "border-[var(--bad)]" : "border-[var(--border)]"
        } ${className}`}
        {...rest}
      />
      {error || hint ? (
        <p id={messageId} className={`text-sm ${error ? "text-[var(--bad)]" : "text-[var(--ink-soft)]"}`}>
          {error ?? hint}
        </p>
      ) : null}
    </div>
  );
}
