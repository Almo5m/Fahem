"use client";

import { useState, useTransition } from "react";
import { Button } from "@/components/ui/button";
import { clampTarget, TARGET_PRESETS, MAX_TARGET, MIN_TARGET } from "@/features/plan/weekly-plan";
import { savePlanAction } from "@/features/profile/actions";

const PRESETS: number[] = [...TARGET_PRESETS];
const HIGH_LOAD = 150;

export function PlanPicker({ suggested, current }: { suggested: number; current: number | null }) {
  const [target, setTarget] = useState<number>(current ?? suggested);
  const [custom, setCustom] = useState(PRESETS.includes(current ?? suggested) ? "" : String(current ?? suggested));
  const [pending, startTransition] = useTransition();
  const perDay = Math.ceil(target / 6);

  function pickCustom(value: string) {
    setCustom(value);
    const number = Number(value);
    if (Number.isFinite(number) && value !== "") setTarget(clampTarget(number));
  }

  return (
    <main className="rise space-y-6">
      <header className="space-y-2">
        <h1 className="text-3xl font-black">كام كلمة في الأسبوع؟</h1>
        <p className="text-[var(--ink-soft)]">بنوزعهم على 6 أيام، والجمعة إجازة. تقدر تغيّر ده في أي وقت.</p>
      </header>

      <ul className="grid grid-cols-2 gap-3">
        {PRESETS.map((preset) => (
          <li key={preset}>
            <button
              type="button"
              aria-pressed={target === preset && custom === ""}
              onClick={() => {
                setTarget(preset);
                setCustom("");
              }}
              className={`relative min-h-20 w-full rounded-2xl border-2 p-3 text-center transition ${
                target === preset && custom === "" ? "border-[var(--primary)] bg-[var(--primary-soft)]" : "border-[var(--border)] bg-[var(--surface-strong)]"
              }`}
            >
              <span className="block text-3xl font-black">{preset}</span>
              <span className="block text-xs font-bold text-[var(--ink-soft)]">كلمة / أسبوع</span>
              {preset === suggested ? <span className="absolute -top-2 end-2 rounded-full bg-[var(--primary)] px-2 py-0.5 text-[11px] font-black text-[var(--primary-ink)]">مقترح</span> : null}
            </button>
          </li>
        ))}
      </ul>

      <div className="space-y-1.5">
        <label htmlFor="custom-target" className="block text-sm font-bold">
          أو اكتب رقم تاني ({MIN_TARGET} إلى {MAX_TARGET})
        </label>
        <input
          id="custom-target"
          type="number"
          inputMode="numeric"
          min={MIN_TARGET}
          max={MAX_TARGET}
          value={custom}
          onChange={(event) => pickCustom(event.target.value)}
          className="min-h-12 w-full rounded-2xl border border-[var(--border)] bg-[var(--surface-strong)] px-4 text-base"
        />
      </div>

      <p className="card-flat p-4 text-center font-bold">
        {target} كلمة في الأسبوع = حوالي <span className="text-[var(--primary)]">{perDay}</span> كلمة جديدة في اليوم
      </p>
      {target > HIGH_LOAD ? <p className="text-sm font-semibold text-[var(--warn)]">الرقم ده عالي. لو حسّيت إنه تقيل قلّله، الاستمرار أهم من السرعة.</p> : null}

      <Button block loading={pending} onClick={() => startTransition(() => savePlanAction(target))}>
        {current === null ? "ابدأ" : "احفظ"}
      </Button>
    </main>
  );
}
