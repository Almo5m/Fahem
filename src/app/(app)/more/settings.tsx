"use client";

import { useEffect, useState, useTransition } from "react";
import { Button } from "@/components/ui/button";
import { MoonIcon, SunIcon } from "@/components/ui/icons";
import { GRADES } from "@/features/curriculum/curriculum";
import { clampTarget, MAX_TARGET, MIN_TARGET } from "@/features/plan/weekly-plan";
import { deleteAccountAction, updateGradeAction, removeParentPhoneAction, setBoVisibleAction, updateNameAction, updateTargetAction } from "@/features/profile/actions";

const DELETE_PHRASE = "احذف حسابي";

function readTheme(): "light" | "dark" {
  const attribute = document.documentElement.getAttribute("data-theme");
  if (attribute === "light" || attribute === "dark") return attribute;
  return window.matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light";
}

interface SettingsProps {
  grade: number | null;
  name: string;
  target: number;
  showBo: boolean;
  hasParentPhone: boolean;
}

export function Settings({ grade, name, target, showBo, hasParentPhone }: SettingsProps) {
  const [theme, setTheme] = useState<"light" | "dark">("light");
  const [nameValue, setNameValue] = useState(name);
  const [targetValue, setTargetValue] = useState(String(target));
  const [bo, setBo] = useState(showBo);
  const [phoneSaved, setPhoneSaved] = useState(hasParentPhone);
  const [message, setMessage] = useState<{ text: string; bad: boolean } | null>(null);
  const [confirmation, setConfirmation] = useState("");
  const [pending, startTransition] = useTransition();

  useEffect(() => setTheme(readTheme()), []);

  function toggleTheme() {
    const next = theme === "dark" ? "light" : "dark";
    setTheme(next);
    document.documentElement.setAttribute("data-theme", next);
    try {
      localStorage.setItem("fahem-theme", next);
    } catch {
      /* the choice just won't be remembered */
    }
  }

  function run(task: () => Promise<{ error?: string } | void>, success: string) {
    setMessage(null);
    startTransition(async () => {
      try {
        const result = await task();
        setMessage(result && result.error ? { text: result.error, bad: true } : { text: success, bad: false });
      } catch {
        setMessage({ text: "حصلت مشكلة. جرّب تاني.", bad: true });
      }
    });
  }

  return (
    <div className="space-y-4">
      {message ? (
        <p role="status" className={`rounded-2xl px-4 py-3 text-sm font-bold ${message.bad ? "bg-[var(--bad-soft)] text-[var(--bad)]" : "bg-[var(--good-soft)] text-[var(--good)]"}`}>
          {message.text}
        </p>
      ) : null}

      <section className="card space-y-3 p-4">
        <label htmlFor="name" className="block font-black">
          اسمك
        </label>
        <div className="flex gap-2">
          <input id="name" value={nameValue} maxLength={60} onChange={(event) => setNameValue(event.target.value)} className="min-h-12 min-w-0 flex-1 rounded-2xl border border-[var(--border)] bg-[var(--surface-strong)] px-4" />
          <Button disabled={pending || nameValue.trim() === name} onClick={() => run(() => updateNameAction(nameValue), "اتحفظ الاسم")}>
            حفظ
          </Button>
        </div>
      </section>

      <section className="card space-y-3 p-4">
        <label htmlFor="grade" className="block font-black">
          صفك الدراسي
        </label>
        <select
          id="grade"
          defaultValue={grade ?? ""}
          disabled={pending}
          onChange={(event) => {
            const next = Number(event.target.value);
            if (window.confirm("لو غيّرت الصف هتظهر لك كلمات المنهج بتاعته وترتيب صفه. تكمّل؟")) run(() => updateGradeAction(next), "اتغيّر الصف");
            else event.target.value = String(grade ?? "");
          }}
          className="min-h-12 w-full rounded-2xl border border-[var(--border)] bg-[var(--surface-strong)] px-4"
        >
          {GRADES.map((item) => (
            <option key={item.value} value={item.value}>
              {item.label}
            </option>
          ))}
        </select>
      </section>

      <section className="card space-y-3 p-4">
        <label htmlFor="target" className="block font-black">
          هدف الكلمات في الأسبوع (اختياري)
        </label>
        <div className="flex gap-2">
          <input
            id="target"
            type="number"
            inputMode="numeric"
            min={MIN_TARGET}
            max={MAX_TARGET}
            value={targetValue}
            onChange={(event) => setTargetValue(event.target.value)}
            className="min-h-12 min-w-0 flex-1 rounded-2xl border border-[var(--border)] bg-[var(--surface-strong)] px-4"
          />
          <Button
            disabled={pending}
            onClick={() => {
              const next = clampTarget(Number(targetValue));
              setTargetValue(String(next));
              run(() => updateTargetAction(next), "اتحفظت الخطة");
            }}
          >
            حفظ
          </Button>
        </div>
        <p className="text-xs text-[var(--ink-soft)]">من {MIN_TARGET} لـ {MAX_TARGET} كلمة.</p>
      </section>

      <section className="card divide-y divide-[var(--border)]">
        <button type="button" onClick={toggleTheme} className="flex min-h-14 w-full items-center justify-between px-4 font-bold">
          <span>{theme === "dark" ? "الوضع الفاتح" : "الوضع الداكن"}</span>
          {theme === "dark" ? <SunIcon size={22} /> : <MoonIcon size={22} />}
        </button>
        <label className="flex min-h-14 items-center justify-between px-4 font-bold">
          <span>إظهار بو</span>
          <input
            type="checkbox"
            checked={bo}
            onChange={(event) => {
              setBo(event.target.checked);
              run(() => setBoVisibleAction(event.target.checked), "اتحفظ");
            }}
            className="size-6 accent-[var(--primary)]"
          />
        </label>
      </section>

      {phoneSaved ? (
        <section className="card space-y-2 p-4">
          <p className="font-black">رقم ولي الأمر</p>
          <p className="text-sm text-[var(--ink-soft)]">محفوظ عندنا عشان التقرير الأسبوعي. تقدر تمسحه في أي وقت.</p>
          <Button
            variant="secondary"
            disabled={pending}
            onClick={() =>
              run(async () => {
                await removeParentPhoneAction();
                setPhoneSaved(false);
              }, "اتمسح الرقم")
            }
          >
            امسح الرقم
          </Button>
        </section>
      ) : null}

      <section className="card space-y-3 border border-[var(--bad)] p-4">
        <p className="font-black text-[var(--bad)]">حذف الحساب</p>
        <p className="text-sm text-[var(--ink-soft)]">كل بياناتك هتتمسح نهائي ومش هنقدر نرجعها. اكتب "{DELETE_PHRASE}" للتأكيد.</p>
        <input value={confirmation} onChange={(event) => setConfirmation(event.target.value)} aria-label="تأكيد الحذف" className="min-h-12 w-full rounded-2xl border border-[var(--border)] bg-[var(--surface-strong)] px-4" />
        <Button variant="danger" disabled={confirmation.trim() !== DELETE_PHRASE} loading={pending} onClick={() => run(() => deleteAccountAction(confirmation.trim()), "")}>
          احذف حسابي نهائي
        </Button>
      </section>
    </div>
  );
}
