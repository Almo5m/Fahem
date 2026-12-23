"use client";

import { useActionState } from "react";
import { Button } from "@/components/ui/button";
import { Field } from "@/components/ui/field";
import { forgotPasswordAction, type AuthFormState } from "../login/actions";

export function ForgotForm() {
  const [state, action, pending] = useActionState<AuthFormState, FormData>(forgotPasswordAction, {});
  return (
    <form action={action} className="space-y-4">
      <Field label="الإيميل" name="email" type="email" autoComplete="email" inputMode="email" required dir="ltr" />
      {state.error ? (
        <p role="alert" className="rounded-2xl bg-[var(--bad-soft)] px-4 py-3 text-sm font-semibold text-[var(--bad)]">
          {state.error}
        </p>
      ) : null}
      {state.notice ? (
        <p role="status" className="rounded-2xl bg-[var(--good-soft)] px-4 py-3 text-sm font-semibold text-[var(--good)]">
          {state.notice}
        </p>
      ) : null}
      <Button type="submit" block loading={pending}>
        ابعت الرابط
      </Button>
      <a href="/login" className="flex min-h-11 items-center justify-center text-sm font-bold text-[var(--primary)]">
        رجوع لتسجيل الدخول
      </a>
    </form>
  );
}
