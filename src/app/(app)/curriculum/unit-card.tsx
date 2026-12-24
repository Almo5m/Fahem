"use client";

import Link from "next/link";
import { useTransition } from "react";
import { ArrowIcon, CheckIcon } from "@/components/ui/icons";
import { ProgressBar } from "@/components/ui/progress-bar";
import { startUnitAction } from "@/features/curriculum/actions";

export interface UnitCardProps {
  id: string;
  number: number;
  title: string;
  total: number;
  done: number;
  current: boolean;
  readOnly?: boolean;
}

export function UnitCard({ id, number, title, total, done, current, readOnly = false }: UnitCardProps) {
  const [pending, start] = useTransition();
  const finished = total > 0 && done >= total;
  return (
    <div className={`card flex h-full flex-col gap-3 p-4 ${current ? "border-2 border-[var(--primary)]" : ""}`}>
      <div className="flex items-start gap-3">
        <span
          className={`grid size-11 shrink-0 place-items-center rounded-xl text-lg font-black ${
            finished ? "bg-[var(--good-soft)] text-[var(--good)]" : current ? "bg-[var(--primary)] text-[var(--primary-ink)]" : "bg-[var(--primary-soft)] text-[var(--primary)]"
          }`}
          aria-hidden="true"
        >
          {finished ? <CheckIcon size={22} /> : number}
        </span>
        <div className="min-w-0 flex-1">
          <Link href={`/curriculum/${id}`} className="block truncate text-lg font-black leading-tight hover:text-[var(--primary)]">
            {title}
          </Link>
          <p className="text-sm text-[var(--ink-soft)]">
            {total === 0 ? "قريبًا" : finished ? "خلصتها" : current ? "وحدتك الحالية" : `${total} كلمة`}
          </p>
        </div>
      </div>

      {total > 0 ? (
        <div className="mt-auto space-y-3">
          <div className="flex items-center gap-3">
            <div className="flex-1">
              <ProgressBar value={done} max={total} label={`${done} من ${total} كلمة`} />
            </div>
            <span className="text-xs font-black tabular-nums text-[var(--ink-soft)]">
              {done}/{total}
            </span>
          </div>
          {!current && !finished ? (
            <button
              type="button"
              disabled={pending || readOnly}
              onClick={() => start(() => startUnitAction(id))}
              className="flex min-h-11 w-full items-center justify-center gap-2 rounded-full bg-[var(--primary-soft)] px-4 text-sm font-black text-[var(--primary)] transition hover:brightness-95 disabled:opacity-50"
            >
              ابدأ من هنا
              <ArrowIcon size={16} />
            </button>
          ) : null}
        </div>
      ) : null}
    </div>
  );
}
