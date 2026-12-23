"use client";

import { useState, useTransition } from "react";
import type { Word } from "@/lib/types";
import { deleteUnitAction, deleteWordAction, setLevelStatusAction, setUnitStatusAction, setWordStatusAction, updateWordAction } from "../actions";

type Status = "draft" | "review" | "published";

const STATUS_LABEL: Record<Status, string> = { draft: "مسودة", review: "مراجعة", published: "منشورة" };
const small = "min-h-11 rounded-full bg-[var(--primary-soft)] px-4 text-sm font-black text-[var(--primary)] disabled:opacity-50";

export function UnitActions({ unitId, wordCount, review, draft, published }: { unitId: string; wordCount: number; review: number; draft: number; published: number }) {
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
      <button
        type="button"
        className="min-h-11 rounded-full bg-[var(--bad-soft)] px-4 text-sm font-black text-[var(--bad)] disabled:opacity-50"
        disabled={pending}
        onClick={() => {
          if (window.confirm(`تمسح الوحدة و${wordCount} كلمة وتقدم الطلاب عليهم؟ مينفعش ترجع.`)) start(() => deleteUnitAction(unitId));
        }}
      >
        امسح الوحدة
      </button>
    </div>
  );
}

const input = "min-h-11 w-full rounded-xl border border-[var(--border)] bg-[var(--surface-strong)] px-3";

function examplesToText(examples: Word["extra_examples"]): string {
  return examples.map((example) => `${example.en} | ${example.ar}`).join("\n");
}

function textToExamples(text: string): { en: string; ar: string }[] {
  return text
    .split("\n")
    .map((line) => line.trim())
    .filter(Boolean)
    .map((line) => {
      const [en, ...rest] = line.split("|");
      return { en: en.trim(), ar: rest.join("|").trim() };
    });
}

export function WordRow({ word }: { word: Word }) {
  const [editing, setEditing] = useState(false);
  const [form, setForm] = useState({
    term: word.term,
    pos: word.pos,
    meaning_ar: word.meaning_ar,
    example_en: word.example_en ?? "",
    example_ar: word.example_ar ?? "",
    situation_en: word.situation_en ?? "",
    situation_ar: word.situation_ar ?? "",
    memory_hook: word.memory_hook ?? "",
    synonyms: (word.synonyms ?? []).join(", "),
    extra_examples: examplesToText(word.extra_examples ?? []),
  });
  const [error, setError] = useState<string | null>(null);
  const [pending, start] = useTransition();
  const next: Status = word.status === "published" ? "review" : "published";
  const set = (key: keyof typeof form) => (event: { target: { value: string } }) => setForm({ ...form, [key]: event.target.value });

  function save() {
    start(async () => {
      const result = await updateWordAction(word.id, {
        ...form,
        synonyms: form.synonyms.split(/[,،]/).map((item) => item.trim()).filter(Boolean),
        extra_examples: textToExamples(form.extra_examples),
      });
      if (result.error) setError(result.error);
      else {
        setError(null);
        setEditing(false);
      }
    });
  }

  if (!editing) {
    return (
      <li className="flex flex-wrap items-center gap-3 py-2">
        <span lang="en" className="ltr font-black">{word.term}</span>
        <span className="flex-1 text-sm text-[var(--ink-soft)]">{word.meaning_ar}</span>
        <span className="text-xs font-bold text-[var(--ink-soft)]">{STATUS_LABEL[word.status]}</span>
        <button type="button" className={small} onClick={() => setEditing(true)}>
          تعديل
        </button>
        <button type="button" className={small} disabled={pending} onClick={() => start(() => setWordStatusAction(word.id, next))}>
          {next === "published" ? "نشر" : "سحب"}
        </button>
      </li>
    );
  }

  return (
    <li className="space-y-2 py-3">
      <div className="grid grid-cols-2 gap-2">
        <input aria-label="الكلمة" dir="ltr" value={form.term} onChange={set("term")} className={input} />
        <input aria-label="النوع" dir="ltr" value={form.pos} onChange={set("pos")} className={input} />
      </div>
      <input aria-label="المعنى" value={form.meaning_ar} onChange={set("meaning_ar")} className={input} />
      <input aria-label="الموقف بالإنجليزي" dir="ltr" placeholder="situation_en" value={form.situation_en} onChange={set("situation_en")} className={input} />
      <input aria-label="الموقف بالعربي" placeholder="الموقف بالعربي" value={form.situation_ar} onChange={set("situation_ar")} className={input} />
      <input aria-label="المثال بالإنجليزي" dir="ltr" placeholder="example_en" value={form.example_en} onChange={set("example_en")} className={input} />
      <input aria-label="المثال بالعربي" placeholder="المثال بالعربي" value={form.example_ar} onChange={set("example_ar")} className={input} />
      <textarea aria-label="خطاف الذاكرة" placeholder="خطاف الذاكرة" rows={2} value={form.memory_hook} onChange={set("memory_hook")} className={`${input} py-2`} />
      <input aria-label="المرادفات" dir="ltr" placeholder="synonyms, مفصولة بفاصلة" value={form.synonyms} onChange={set("synonyms")} className={input} />
      <textarea aria-label="أمثلة شبيهة" dir="ltr" placeholder={"سطر لكل مثال: English sentence | الترجمة"} rows={3} value={form.extra_examples} onChange={set("extra_examples")} className={`${input} py-2`} />
      {error ? <p role="alert" className="text-sm font-bold text-[var(--bad)]">{error}</p> : null}
      <div className="flex flex-wrap gap-2">
        <button type="button" className={small} disabled={pending} onClick={save}>
          حفظ
        </button>
        <button type="button" className="min-h-11 px-4 text-sm font-bold text-[var(--ink-soft)]" onClick={() => setEditing(false)}>
          إلغاء
        </button>
        <button
          type="button"
          className="min-h-11 rounded-full bg-[var(--bad-soft)] px-4 text-sm font-black text-[var(--bad)]"
          disabled={pending}
          onClick={() => {
            if (window.confirm("تمسح الكلمة وتقدم الطلاب عليها؟")) start(() => deleteWordAction(word.id));
          }}
        >
          امسح الكلمة
        </button>
      </div>
    </li>
  );
}

const LEVELS = [
  { key: "grade-1", label: "أولى ثانوي" },
  { key: "grade-2", label: "تانية ثانوي" },
  { key: "grade-3", label: "تالتة ثانوي" },
  { key: "all", label: "كل الوحدات" },
] as const;

/** One-click publishing for a whole level. Asks for confirmation because it reaches every unit in it. */
export function BulkActions() {
  const [pending, start] = useTransition();
  const [done, setDone] = useState<string | null>(null);

  function publish(level: (typeof LEVELS)[number]) {
    if (!window.confirm(`تنشر كل كلمات ${level.label} (المسودات والمراجعة)؟`)) return;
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
