"use client";

import Link from "next/link";
import { useTransition } from "react";
import { ProgressBar } from "@/components/ui/progress-bar";
import { startUnitAction } from "@/features/curriculum/actions";

interface UnitCardProps {
  id: string;
  title: string;
  total: number;
  done: number;
  current: boolean;
}

export function UnitCard({ id, title, total, done, current }: UnitCardProps) {
  const [pending, start] = useTransition();
  const finished = total > 0 && done >= total;
  return (
    <div className={`card space-y-3 p-4 ${current ? "border-2 border-[var(--primary)]" : ""}`}>
      <div className="flex items-start justify-between gap-3">
        <Link href={`/curriculum/${id}`} className="flex min-h-11 flex-1 items-center text-lg font-black">
          {title}
        </Link>
        {current ? <span className="rounded-full bg-[var(--primary)] px-3 py-1 text-xs font-black text-[var(--primary-ink)]">وحدتك الحالية</span> : null}
        {finished ? <span className="rounded-full bg-[var(--good-soft)] px-3 py-1 text-xs font-black text-[var(--good)]">خلصتها</span> : null}
      </div>
      {total === 0 ? (
        <p className="text-sm font-semibold text-[var(--ink-soft)]">قريبًا</p>
      ) : (
        <>
          <ProgressBar value={done} max={total} label={`${done} من ${total} كلمة`} />
          <div className="flex items-center justify-between">
            <p className="text-sm font-bold text-[var(--ink-soft)]">
              {done} / {total} كلمة
            </p>
            {!current && !finished ? (
              <button
                type="button"
                disabled={pending}
                onClick={() => start(() => startUnitAction(id))}
                className="min-h-11 rounded-full bg-[var(--primary-soft)] px-4 text-sm font-black text-[var(--primary)] disabled:opacity-50"
              >
                ابدأ من هنا
              </button>
            ) : null}
          </div>
        </>
      )}
    </div>
  );
}
