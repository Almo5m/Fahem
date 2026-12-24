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

      <div className="grid gap-4 md:grid-cols-2">
        <Group title="حسابك" description="الاسم ده بيظهر في لوحة الترتيب.">
          <div className="space-y-4">
            <div>
              <label htmlFor="name" className="mb-1.5 block text-sm font-bold">
                الاسم
              </label>
              <div className="flex gap-2">
                <input id="name" value={nameValue} maxLength={60} onChange={(event) => setNameValue(event.target.value)} className={INPUT} />
                <Button disabled={pending || nameValue.trim() === name} onClick={() => run(() => updateNameAction(nameValue), "اتحفظ الاسم")}>
                  حفظ
                </Button>
              </div>
            </div>
            <div>
              <label htmlFor="grade" className="mb-1.5 block text-sm font-bold">
                الصف الدراسي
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
                className={`${INPUT} w-full`}
              >
                {GRADES.map((item) => (
                  <option key={item.value} value={item.value}>
                    {item.label}
                  </option>
                ))}
              </select>
            </div>
          </div>
        </Group>

        <Group title="هدفك" description="اختياري. بنوزع الكلمات على 6 أيام والجمعة إجازة.">
          <label htmlFor="target" className="mb-1.5 block text-sm font-bold">
            كلمات جديدة في الأسبوع
          </label>
          <div className="flex gap-2">
            <input id="target" type="number" inputMode="numeric" min={MIN_TARGET} max={MAX_TARGET} value={targetValue} onChange={(event) => setTargetValue(event.target.value)} className={INPUT} />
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
          <p className="mt-2 text-xs text-[var(--ink-soft)]">
            من {MIN_TARGET} لـ {MAX_TARGET} كلمة.
          </p>
        </Group>

        <Group title="المظهر">
          <div className="divide-y divide-[var(--border)]">
            <button type="button" onClick={toggleTheme} className="flex min-h-14 w-full items-center justify-between font-bold">
              <span>{theme === "dark" ? "الوضع الفاتح" : "الوضع الداكن"}</span>
              <span className="grid size-10 place-items-center rounded-xl bg-[var(--primary-soft)] text-[var(--primary)]">{theme === "dark" ? <SunIcon size={22} /> : <MoonIcon size={22} />}</span>
            </button>
            <label className="flex min-h-14 items-center justify-between font-bold">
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
          </div>
        </Group>

        {phoneSaved ? (
          <Group title="رقم ولي الأمر" description="محفوظ عندنا عشان التقرير الأسبوعي. تقدر تمسحه في أي وقت.">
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
          </Group>
        ) : null}
      </div>

      <details className="card group border-[var(--bad)]/40 p-4">
        <summary className="flex min-h-11 cursor-pointer list-none items-center justify-between font-black text-[var(--bad)]">
          حذف الحساب
          <span className="text-xs font-bold text-[var(--ink-soft)] group-open:hidden">افتح</span>
        </summary>
        <div className="mt-3 space-y-3">
          <p className="text-sm text-[var(--ink-soft)]">كل بياناتك هتتمسح نهائي ومش هنقدر نرجعها. اكتب "{DELETE_PHRASE}" للتأكيد.</p>
          <input value={confirmation} onChange={(event) => setConfirmation(event.target.value)} aria-label="تأكيد الحذف" className={`${INPUT} w-full`} />
          <Button variant="danger" disabled={confirmation.trim() !== DELETE_PHRASE} loading={pending} onClick={() => run(() => deleteAccountAction(confirmation.trim()), "")}>
            احذف حسابي نهائي
          </Button>
        </div>
      </details>
    </div>
  );
}

const INPUT = "min-h-12 min-w-0 flex-1 rounded-xl border border-[var(--border)] bg-[var(--surface-sunken)] px-4 text-base";

function Group({ title, description, children }: { title: string; description?: string; children: React.ReactNode }) {
  return (
    <section className="card p-4 md:p-5">
      <h2 className="text-lg font-black">{title}</h2>
      {description ? <p className="mb-3 text-sm text-[var(--ink-soft)]">{description}</p> : <div className="mb-2" />}
      {children}
    </section>
  );
}
