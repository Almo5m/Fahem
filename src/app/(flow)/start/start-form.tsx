"use client";

import { useActionState, useState } from "react";
import { Button } from "@/components/ui/button";
import { Field } from "@/components/ui/field";
import { saveStartAction, type StartFormState } from "@/features/profile/actions";

export function StartForm({ initialName }: { initialName: string }) {
  const [state, action, pending] = useActionState<StartFormState, FormData>(saveStartAction, {});
  const [phone, setPhone] = useState("");

  return (
    <form action={action} className="space-y-5">
      <Field label="اسمك" name="name" defaultValue={initialName} autoComplete="name" maxLength={60} required hint="الاسم ده هيظهر في لوحة الترتيب." />

      <section className="card-flat space-y-3 p-4">
        <Field
          label="رقم ولي الأمر (اختياري)"
          name="parentPhone"
          type="tel"
          inputMode="tel"
          dir="ltr"
          autoComplete="off"
          placeholder="01012345678"
          value={phone}
          onChange={(event) => setPhone(event.target.value)}
          hint="هنبعتله تقرير أسبوعي عن تقدمك على واتساب. الرقم بيشوفه المعلّم بس."
        />
        {phone.trim() ? (
          <label className="flex min-h-11 items-start gap-3 text-sm font-semibold">
            <input type="checkbox" name="parentConsent" className="mt-1 size-5 accent-[var(--primary)]" />
            <span>موافق إن ولي أمري يوصله تقرير أسبوعي عن تقدمي.</span>
          </label>
        ) : null}
      </section>

      {state.error ? (
        <p role="alert" className="rounded-2xl bg-[var(--bad-soft)] px-4 py-3 text-sm font-bold text-[var(--bad)]">
          {state.error}
        </p>
      ) : null}
      <Button type="submit" block loading={pending}>
        كمّل لاختبار المستوى
      </Button>
    </form>
  );
}
