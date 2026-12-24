type Tone = "primary" | "good" | "warn" | "neutral";

const TONES: Record<Tone, { icon: string; value: string }> = {
  primary: { icon: "bg-[var(--primary-soft)] text-[var(--primary)]", value: "text-[var(--ink)]" },
  good: { icon: "bg-[var(--good-soft)] text-[var(--good)]", value: "text-[var(--ink)]" },
  warn: { icon: "bg-[var(--warn-soft)] text-[var(--warn)]", value: "text-[var(--ink)]" },
  neutral: { icon: "bg-[var(--surface-sunken)] text-[var(--ink-soft)]", value: "text-[var(--ink)]" },
};

/** One number with a label and an icon. The tile is a definition, so assistive tech reads label then value. */
export function StatTile({ icon, label, value, hint, tone = "primary" }: { icon: React.ReactNode; label: string; value: React.ReactNode; hint?: string; tone?: Tone }) {
  return (
    <div className="card flex items-center gap-3 p-4">
      <span className={`grid size-11 shrink-0 place-items-center rounded-xl ${TONES[tone].icon}`} aria-hidden="true">
        {icon}
      </span>
      <dl className="min-w-0">
        <dt className="eyebrow truncate">{label}</dt>
        <dd className={`text-2xl font-black leading-tight ${TONES[tone].value}`}>{value}</dd>
        {hint ? <dd className="truncate text-xs text-[var(--ink-soft)]">{hint}</dd> : null}
      </dl>
    </div>
  );
}
