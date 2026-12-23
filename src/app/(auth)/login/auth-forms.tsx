"use client";

import { useActionState, useState } from "react";
import { Button } from "@/components/ui/button";
import { Field } from "@/components/ui/field";
import { createBrowserSupabase } from "@/lib/supabase/browser";
import { signInAction, signUpAction, type AuthFormState } from "./actions";

const INITIAL: AuthFormState = {};

function Message({ state }: { state: AuthFormState }) {
  if (state.error) {
    return (
      <p role="alert" className="rounded-2xl bg-[var(--bad-soft)] px-4 py-3 text-sm font-semibold text-[var(--bad)]">
        {state.error}
      </p>
    );
  }
  if (state.notice) {
    return (
      <p role="status" className="rounded-2xl bg-[var(--good-soft)] px-4 py-3 text-sm font-semibold text-[var(--good)]">
        {state.notice}
      </p>
    );
  }
  return null;
}

function GoogleButton({ next }: { next: string }) {
  const [loading, setLoading] = useState(false);
  const [failed, setFailed] = useState(false);

  async function start() {
    setLoading(true);
    setFailed(false);
    const supabase = createBrowserSupabase();
    const { error } = await supabase.auth.signInWithOAuth({
      provider: "google",
      options: { redirectTo: `${window.location.origin}/auth/callback?next=${encodeURIComponent(next)}` },
    });
    if (error) {
      setFailed(true);
      setLoading(false);
    }
  }

  return (
    <div className="space-y-2">
      <Button type="button" variant="secondary" block loading={loading} onClick={start}>
        كمّل بحساب جوجل
      </Button>
      {failed ? (
        <p role="alert" className="text-sm text-[var(--bad)]">
          الدخول بجوجل مش شغال دلوقتي. استخدم الإيميل وكلمة السر.
        </p>
      ) : null}
    </div>
  );
}

export function AuthForms({ next }: { next: string }) {
  const [mode, setMode] = useState<"signin" | "signup">("signin");
  const [signInState, signInSubmit, signingIn] = useActionState(signInAction, INITIAL);
  const [signUpState, signUpSubmit, signingUp] = useActionState(signUpAction, INITIAL);

  return (
    <div className="space-y-6">
      <div role="tablist" aria-label="نوع الدخول" className="grid grid-cols-2 rounded-full bg-[var(--primary-soft)] p-1">
        {(
          [
            ["signin", "تسجيل دخول"],
            ["signup", "حساب جديد"],
          ] as const
        ).map(([key, label]) => (
          <button
            key={key}
            type="button"
            role="tab"
            aria-selected={mode === key}
            onClick={() => setMode(key)}
            className={`min-h-11 rounded-full text-sm font-bold transition ${
              mode === key ? "bg-[var(--surface-strong)] text-[var(--primary)] shadow-sm" : "text-[var(--ink-soft)]"
            }`}
          >
            {label}
          </button>
        ))}
      </div>

      {mode === "signin" ? (
        <form action={signInSubmit} className="space-y-4">
          <input type="hidden" name="next" value={next} />
          <Field label="الإيميل" name="email" type="email" autoComplete="email" inputMode="email" required dir="ltr" />
          <Field label="كلمة السر" name="password" type="password" autoComplete="current-password" required dir="ltr" />
          <Message state={signInState} />
          <Button type="submit" block loading={signingIn}>
            ادخل
          </Button>
          <a href="/forgot" className="flex min-h-11 items-center justify-center text-sm font-bold text-[var(--primary)]">
            نسيت كلمة السر؟
          </a>
        </form>
      ) : (
        <form action={signUpSubmit} className="space-y-4">
          <Field label="اسمك" name="name" autoComplete="name" required hint="الاسم ده هيظهر في لوحة التصنيف." maxLength={60} />
          <Field label="الإيميل" name="email" type="email" autoComplete="email" inputMode="email" required dir="ltr" />
          <Field label="كلمة السر" name="password" type="password" autoComplete="new-password" required minLength={8} hint="8 حروف أو أرقام على الأقل." dir="ltr" />
          <label className="flex min-h-11 items-start gap-3 text-sm text-[var(--ink-soft)]">
            <input type="checkbox" name="accept" className="mt-1.5 size-5 accent-[var(--primary)]" />
            <span>
              موافق على{" "}
              <a href="/terms" className="font-bold text-[var(--primary)]">
                الشروط
              </a>{" "}
              و
              <a href="/privacy" className="font-bold text-[var(--primary)]">
                سياسة الخصوصية
              </a>
            </span>
          </label>
          <Message state={signUpState} />
          <Button type="submit" block loading={signingUp}>
            اعمل الحساب
          </Button>
        </form>
      )}

      <div className="flex items-center gap-3 text-xs text-[var(--ink-soft)]">
        <span className="h-px flex-1 bg-[var(--border)]" />
        أو
        <span className="h-px flex-1 bg-[var(--border)]" />
      </div>
      <GoogleButton next={next} />
    </div>
  );
}
