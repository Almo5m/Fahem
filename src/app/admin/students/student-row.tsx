"use client";

import Link from "next/link";
import { useState, useTransition } from "react";
import { setHiddenAction } from "../actions";

const small = "min-h-11 rounded-full bg-[var(--primary-soft)] px-4 text-sm font-black text-[var(--primary)] disabled:opacity-50";

interface StudentRowProps {
  id: string;
  name: string;
  grade: string;
  phone: string | null;
  hidden: boolean;
  report: string;
}

export function StudentRow({ id, name, grade, phone, hidden, report }: StudentRowProps) {
  const [copied, setCopied] = useState<"ok" | "fail" | null>(null);
  const [isHidden, setIsHidden] = useState(hidden);
  const [pending, start] = useTransition();

  async function copy() {
    try {
      await navigator.clipboard.writeText(report);
      setCopied("ok");
    } catch {
      setCopied("fail");
    }
  }

  return (
    <li className="card space-y-3 p-4">
      <div className="flex items-center justify-between gap-3">
        <Link href={`/admin/students/${id}`} className="flex min-h-11 items-center font-black text-[var(--primary)]">
          {name}
        </Link>
        {grade ? <span className="text-xs font-bold text-[var(--ink-soft)]">{grade}</span> : null}
        {phone ? (
          <a href={`https://wa.me/${phone.replace(/^\+/, "")}`} dir="ltr" target="_blank" rel="noopener noreferrer" className="text-sm font-bold text-[var(--primary)]">
            {phone}
          </a>
        ) : (
          <span className="text-xs text-[var(--ink-soft)]">مفيش رقم ولي أمر</span>
        )}
      </div>
      <pre className="whitespace-pre-wrap rounded-2xl bg-[var(--primary-soft)] p-3 text-sm leading-relaxed">{report}</pre>
      <div className="flex flex-wrap items-center gap-2">
        <button type="button" className={small} onClick={copy}>
          انسخ التقرير
        </button>
        <button
          type="button"
          className={small}
          disabled={pending}
          onClick={() =>
            start(async () => {
              await setHiddenAction(id, !isHidden);
              setIsHidden(!isHidden);
            })
          }
        >
          {isHidden ? "رجّعه للترتيب" : "اخفيه من الترتيب"}
        </button>
        {copied ? <span role="status" className={`text-sm font-bold ${copied === "ok" ? "text-[var(--good)]" : "text-[var(--bad)]"}`}>{copied === "ok" ? "اتنسخ" : "النسخ مش شغال، انسخ يدوي"}</span> : null}
      </div>
    </li>
  );
}
