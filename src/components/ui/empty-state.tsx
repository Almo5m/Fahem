export function EmptyState({ icon, title, text, action }: { icon: React.ReactNode; title: string; text?: string; action?: React.ReactNode }) {
  return (
    <div className="card flex flex-col items-center gap-3 px-6 py-10 text-center">
      <span className="grid size-14 place-items-center rounded-2xl bg-[var(--primary-soft)] text-[var(--primary)]" aria-hidden="true">
        {icon}
      </span>
      <p className="text-lg font-black">{title}</p>
      {text ? <p className="max-w-[40ch] text-sm text-[var(--ink-soft)]">{text}</p> : null}
      {action}
    </div>
  );
}
