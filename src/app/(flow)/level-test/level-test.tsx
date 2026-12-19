"use client";

import Link from "next/link";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { ProgressBar } from "@/components/ui/progress-bar";
import { ExerciseView } from "@/components/study/exercise-view";
import { submitPlacementAction } from "@/features/placement/actions";
import { rankByKey } from "@/features/placement/ranks";
import type { PromptItem } from "@/features/study/prompts";

interface Outcome {
  rankKey: string;
  percent: number;
  suggestedTarget: number;
}

export function LevelTest({ items, onboarded }: { items: PromptItem[]; onboarded: boolean }) {
  const [index, setIndex] = useState(0);
  const [answers, setAnswers] = useState<{ wordId: string; kind: PromptItem["kind"]; answer: string }[]>([]);
  const [outcome, setOutcome] = useState<Outcome | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function submitAll(all: typeof answers) {
    setBusy(true);
    setError(null);
    try {
      setOutcome(await submitPlacementAction(all));
    } catch {
      setError("معرفناش نحسب النتيجة. تأكد من النت وجرّب تاني.");
    }
    setBusy(false);
  }

  async function onAnswer(answer: string) {
    const item = items[index];
    const all = [...answers, { wordId: item.wordId, kind: item.kind, answer }];
    setAnswers(all);
    if (index + 1 < items.length) setIndex(index + 1);
    else await submitAll(all);
  }

  if (outcome) {
    const rank = rankByKey(outcome.rankKey);
    return (
      <main className="rise space-y-6 text-center">
        <p className="text-sm font-bold text-[var(--ink-soft)]">مستواك</p>
        <h1 className="text-5xl font-black text-[var(--primary)]">{rank?.label ?? "مبتدئ"}</h1>
        <p className="text-[var(--ink-soft)]">جاوبت صح على {outcome.percent}% من الأسئلة. تقدر تعيد الاختبار بعد 4 أسابيع.</p>
        <Link
          href={onboarded ? "/progress" : "/plan"}
          className="flex min-h-12 items-center justify-center rounded-full bg-[var(--primary)] px-6 font-black text-[var(--primary-ink)]"
        >
          {onboarded ? "ارجع للتقدم" : "اختار خطتك الأسبوعية"}
        </Link>
      </main>
    );
  }

  if (busy && answers.length === items.length) {
    return <p className="py-24 text-center font-bold text-[var(--ink-soft)]">بنحسب نتيجتك...</p>;
  }

  if (error) {
    return (
      <main className="space-y-4 text-center">
        <p role="alert" className="rounded-2xl bg-[var(--bad-soft)] px-4 py-3 text-sm font-bold text-[var(--bad)]">
          {error}
        </p>
        <Button onClick={() => submitAll(answers)} loading={busy}>
          جرّب تاني
        </Button>
      </main>
    );
  }

  if (items.length === 0) {
    return (
      <main className="space-y-4 text-center">
        <p className="font-bold">لسه مفيش كلمات كفاية للاختبار. كمّل وهنظبط مستواك بعدين.</p>
        <Link href="/plan" className="font-black text-[var(--primary)]">
          كمّل للخطة
        </Link>
      </main>
    );
  }

  return (
    <main className="space-y-5">
      <header className="space-y-3">
        <div className="flex items-center justify-between">
          <h1 className="text-xl font-black">اختبار المستوى</h1>
          <p className="text-sm font-bold text-[var(--ink-soft)]">
            {index + 1} / {items.length}
          </p>
        </div>
        <ProgressBar value={index} max={items.length} label="تقدم الاختبار" />
      </header>
      <ExerciseView key={`${items[index].wordId}-${index}`} item={items[index]} busy={busy} onSubmit={onAnswer} />
      <button type="button" onClick={() => onAnswer("")} className="min-h-11 w-full text-sm font-bold text-[var(--ink-soft)]">
        مش عارف، التالي
      </button>
    </main>
  );
}
