"use client";

import { useActionState } from "react";
import { Button } from "@/components/ui/button";
import { Field } from "@/components/ui/field";
import { resetPasswordAction, type AuthFormState } from "../login/actions";

export function ResetForm() {
  const [state, action, pending] = useActionState<AuthFormState, FormData>(resetPasswordAction, {});
  return (
    <form action={action} className="space-y-4">
      <Field label="كلمة السر الجديدة" name="password" type="password" autoComplete="new-password" minLength={8} required dir="ltr" hint="8 حروف أو أرقام على الأقل." />
      <Field label="اكتبها تاني" name="confirm" type="password" autoComplete="new-password" required dir="ltr" />
      {state.error ? (
        <p role="alert" className="rounded-2xl bg-[var(--bad-soft)] px-4 py-3 text-sm font-semibold text-[var(--bad)]">
          {state.error}
        </p>
      ) : null}
      <Button type="submit" block loading={pending}>
        احفظ
      </Button>
    </form>
  );
}
