"use client";

import { useActionState } from "react";
import { Button } from "@/components/ui/button";
import { importWordsAction, type ImportState } from "../actions";

const EXAMPLE = `{
  "unit_id": "g3-t1-u1",
  "unit": {
    "grade": 3,
    "term": 1,
    "title_ar": "الوحدة الأولى",
    "title_en": "Unit 1",
    "sort": 1,
    "lessons": [
      { "id": "g3-t1-u1-l1", "title_ar": "الدرس الأول", "title_en": "Lesson 1" }
    ]
  },
  "words": [
    {
      "lesson": "g3-t1-u1-l1",
      "term": "luggage",
      "pos": "noun",
      "meaning_ar": "شنطة السفر",
      "example_en": "my luggage is heavy",
      "example_ar": "شنطتي تقيلة",
      "situation_en": "At the airport, you wait for your luggage.",
      "situation_ar": "في المطار وانت مستني شنطتك.",
      "memory_hook": "luggage = لاجاج، تخيل لاجئ شايل شنطة تقيلة",
      "synonyms": ["baggage", "bags"],
      "extra_examples": [
        { "en": "Please put your luggage here.", "ar": "من فضلك حط شنطتك هنا." }
      ]
    }
  ]
}`;

export function ImportForm() {
  const [state, action, pending] = useActionState<ImportState, FormData>(importWordsAction, {});
  return (
    <form action={action} className="space-y-3">
      <textarea
        name="json"
        dir="ltr"
        rows={14}
        required
        placeholder={EXAMPLE}
        aria-label="JSON الكلمات"
        className="w-full rounded-2xl border border-[var(--border)] bg-[var(--surface-strong)] p-3 font-mono text-sm"
      />
      <label className="flex min-h-11 items-center gap-3 text-sm font-bold">
        <input type="checkbox" name="update" className="size-5 accent-[var(--primary)]" />
        حدّث الكلمات الموجودة بدل ما أتخطاها (الحالة بتفضل زي ما هي)
      </label>
      {state.errors ? (
        <ul role="alert" className="list-disc space-y-1 rounded-2xl bg-[var(--bad-soft)] px-8 py-3 text-sm font-bold text-[var(--bad)]">
          {state.errors.map((error) => (
            <li key={error}>{error}</li>
          ))}
        </ul>
      ) : null}
      {state.message ? (
        <p role="status" className="rounded-2xl bg-[var(--good-soft)] px-4 py-3 text-sm font-bold text-[var(--good)]">
          {state.message}
        </p>
      ) : null}
      <Button type="submit" loading={pending}>
        استورد
      </Button>
    </form>
  );
}
