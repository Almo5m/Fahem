import type { ButtonHTMLAttributes } from "react";

type Variant = "primary" | "secondary" | "ghost" | "danger";

const VARIANTS: Record<Variant, string> = {
  primary: "bg-[var(--primary)] text-[var(--primary-ink)] hover:brightness-110",
  secondary: "bg-[var(--primary-soft)] text-[var(--primary)] hover:brightness-95",
  ghost: "bg-transparent text-[var(--ink-soft)] hover:bg-[var(--primary-soft)]",
  danger: "bg-[var(--bad-soft)] text-[var(--bad)] hover:brightness-95",
};

interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: Variant;
  loading?: boolean;
  block?: boolean;
}

/** Locked while loading, so a double tap can never submit twice. Minimum touch target is 44px. */
export function Button({ variant = "primary", loading = false, block = false, className = "", disabled, children, ...rest }: ButtonProps) {
  return (
    <button
      {...rest}
      disabled={disabled || loading}
      aria-busy={loading || undefined}
      className={`inline-flex min-h-11 items-center justify-center gap-2 rounded-full px-6 text-base font-bold transition disabled:cursor-not-allowed disabled:opacity-55 ${
        block ? "w-full" : ""
      } ${VARIANTS[variant]} ${className}`}
    >
      {loading ? <span className="size-4 animate-spin rounded-full border-2 border-current border-t-transparent" aria-hidden="true" /> : null}
      {children}
    </button>
  );
}
