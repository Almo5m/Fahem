export function ProgressBar({ value, max, label }: { value: number; max: number; label: string }) {
  const percent = max <= 0 ? 0 : Math.min(100, Math.round((value / max) * 100));
  return (
    <div
      role="progressbar"
      aria-label={label}
      aria-valuemin={0}
      aria-valuemax={max}
      aria-valuenow={Math.min(value, max)}
      className="h-2.5 w-full overflow-hidden rounded-full bg-[var(--primary-soft)]"
    >
      <div className="h-full rounded-full bg-[var(--good)] transition-[width] duration-500" style={{ width: `${percent}%` }} />
    </div>
  );
}
