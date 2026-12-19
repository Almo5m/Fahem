"use client";

import { useState, useTransition } from "react";
import { setLevelStatusAction, setUnitStatusAction, setWordStatusAction, updateWordAction } from "../actions";

type Status = "draft" | "review" | "published";

const STATUS_LABEL: Record<Status, string> = { draft: "مسودة", review: "مراجعة", published: "منشورة" };
const small = "min-h-11 rounded-full bg-[var(--primary-soft)] px-4 text-sm font-black text-[var(--primary)] disabled:opacity-50";

export function UnitActions({ unitId, review, draft, published }: { unitId: string; review: number; draft: number; published: number }) {
  const [pending, start] = useTransition();
  return (
    <div className="flex flex-wrap gap-2">
      {draft > 0 ? (
        <button type="button" className={small} disabled={pending} onClick={() => start(() => setUnitStatusAction(unitId, "draft", "published"))}>
          انشر المسودات ({draft})
        </button>
      ) : null}
      {review > 0 ? (
        <button type="button" className={small} disabled={pending} onClick={() => start(() => setUnitStatusAction(unitId, "review", "published"))}>
          انشر اللي في المراجعة ({review})
        </button>
      ) : null}
      {published > 0 ? (
        <button type="button" className={small} disabled={pending} onClick={() => start(() => setUnitStatusAction(unitId, "published", "review"))}>
          اسحب المنشور
        </button>
      ) : null}
    </div>
  );
}

export function WordRow({ id, term, meaning, status }: { id: string; term: string; meaning: string; status: Status }) {
  const [editing, setEditing] = useState(false);
  const [termValue, setTermValue] = useState(term);
  const [meaningValue, setMeaningValue] = useState(meaning);
  const [error, setError] = useState<string | null>(null);
  const [pending, start] = useTransition();
  const next: Status = status === "published" ? "review" : "published";

  function save() {
    start(async () => {
      const result = await updateWordAction(id, meaningValue, termValue);
      if (result.error) setError(result.error);
      else {
        setError(null);
        setEditing(false);
      }
    });
  }

  return (
    <li className="space-y-2 py-2">
      {editing ? (
        <div className="space-y-2">
          <input aria-label="الكلمة" dir="ltr" value={termValue} onChange={(event) => setTermValue(event.target.value)} className="min-h-11 w-full rounded-xl border border-[var(--border)] bg-[var(--surface-strong)] px-3" />
          <input aria-label="المعنى" value={meaningValue} onChange={(event) => setMeaningValue(event.target.value)} className="min-h-11 w-full rounded-xl border border-[var(--border)] bg-[var(--surface-strong)] px-3" />
          {error ? <p role="alert" className="text-sm font-bold text-[var(--bad)]">{error}</p> : null}
          <div className="flex gap-2">
            <button type="button" className={small} disabled={pending} onClick={save}>
              حفظ
            </button>
            <button type="button" className="min-h-11 px-4 text-sm font-bold text-[var(--ink-soft)]" onClick={() => setEditing(false)}>
              إلغاء
            </button>
          </div>
        </div>
      ) : (
        <div className="flex flex-wrap items-center gap-3">
          <span lang="en" className="ltr font-black">{term}</span>
          <span className="flex-1 text-sm text-[var(--ink-soft)]">{meaning}</span>
          <span className="text-xs font-bold text-[var(--ink-soft)]">{STATUS_LABEL[status]}</span>
          <button type="button" className={small} onClick={() => setEditing(true)}>
            تعديل
          </button>
          <button type="button" className={small} disabled={pending} onClick={() => start(() => setWordStatusAction(id, next))}>
            {next === "published" ? "نشر" : "سحب"}
          </button>
        </div>
      )}
    </li>
  );
}

const LEVELS = [
  { key: "A1", label: "A1" },
  { key: "A2", label: "A2" },
  { key: "B1", label: "B1" },
  { key: "all", label: "كل المستويات" },
] as const;

/** One-click publishing for a whole level. Asks for confirmation because it reaches every unit in it. */
export function BulkActions() {
  const [pending, start] = useTransition();
  const [done, setDone] = useState<string | null>(null);

  function publish(level: (typeof LEVELS)[number]) {
    if (!window.confirm(`تنشر كل كلمات ${level.label} (المسودات والمراجعة) للطلاب؟`)) return;
    setDone(null);
    start(async () => {
      await setLevelStatusAction(level.key, "draft", "published");
      await setLevelStatusAction(level.key, "review", "published");
      setDone(`اتنشرت كلمات ${level.label}`);
    });
  }

  return (
    <section className="card space-y-3 p-4">
      <h2 className="font-black">نشر سريع</h2>
      <div className="flex flex-wrap gap-2">
        {LEVELS.map((level) => (
          <button key={level.key} type="button" className={small} disabled={pending} onClick={() => publish(level)}>
            انشر {level.label}
          </button>
        ))}
      </div>
      {done ? <p role="status" className="text-sm font-bold text-[var(--good)]">{done}</p> : null}
    </section>
  );
}
