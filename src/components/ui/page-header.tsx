export function PageHeader({ title, subtitle, action }: { title: string; subtitle?: string; action?: React.ReactNode }) {
  return (
    <header className="mb-5 flex items-start justify-between gap-4 md:mb-7">
      <div className="min-w-0 space-y-0.5">
        <h1 className="text-2xl font-black leading-tight md:text-3xl">{title}</h1>
        {subtitle ? <p className="text-sm text-[var(--ink-soft)] md:text-base">{subtitle}</p> : null}
      </div>
      {action}
    </header>
  );
}

export function SectionTitle({ children, aside }: { children: React.ReactNode; aside?: React.ReactNode }) {
  return (
    <div className="mb-3 flex items-baseline justify-between gap-3">
      <h2 className="text-lg font-black">{children}</h2>
      {aside ? <div className="text-sm text-[var(--ink-soft)]">{aside}</div> : null}
    </div>
  );
}
