"use client";

import { useEffect, useRef, useState } from "react";
import { Button } from "@/components/ui/button";
import { SpeakerIcon } from "@/components/ui/icons";
import type { PromptItem } from "@/features/study/prompts";
import { useSpeech } from "./use-speech";

interface ExerciseViewProps {
  item: PromptItem;
  busy: boolean;
  onSubmit: (answer: string) => void;
}

const INSTRUCTION: Record<PromptItem["kind"], string> = {
  ar2en: "اكتب الكلمة بالإنجليزي",
  en2ar: "اكتب معناها بالعربي",
  mcq: "اختار المعنى الصح",
  listening: "اسمع وبعدين اكتب الكلمة",
  pronunciation: "قول الكلمة",
};

/** One question. It never shows or knows the correct answer; the server grades it. */
export function ExerciseView({ item, busy, onSubmit }: ExerciseViewProps) {
  const [text, setText] = useState("");
  const input = useRef<HTMLInputElement>(null);
  const { supported, speak } = useSpeech();
  const typed = item.kind !== "mcq";
  const answerIsEnglish = item.kind === "ar2en" || item.kind === "listening";

  useEffect(() => {
    setText("");
    if (typed) input.current?.focus();
    if (item.kind === "listening" && item.speak) speak(item.speak);
  }, [item, typed, speak]);

  return (
    <div className="space-y-5">
      <p className="text-sm font-bold text-[var(--ink-soft)]">{INSTRUCTION[item.kind]}</p>

      {item.kind === "listening" ? (
        <div className="flex flex-col items-center gap-3 py-4">
          <button
            type="button"
            onClick={() => item.speak && speak(item.speak)}
            disabled={!supported}
            className="grid size-24 place-items-center rounded-full bg-[var(--primary-soft)] text-[var(--primary)] transition hover:brightness-95 disabled:opacity-50"
            aria-label="اسمع الكلمة تاني"
          >
            <SpeakerIcon size={40} />
          </button>
          {!supported ? <p className="text-sm text-[var(--bad)]">جهازك مش بيشغّل الصوت. اطلب من المعلّم نسخة تانية.</p> : null}
        </div>
      ) : (
        <p lang={item.promptLang} dir={item.promptLang === "en" ? "ltr" : "rtl"} className={`text-4xl font-black leading-tight ${item.promptLang === "en" ? "ltr" : ""}`}>
          {item.prompt}
        </p>
      )}

      {item.kind === "mcq" && item.options ? (
        <ul className="space-y-2.5">
          {item.options.map((option) => (
            <li key={option}>
              <button
                type="button"
                disabled={busy}
                onClick={() => onSubmit(option)}
                className="flex min-h-14 w-full items-center rounded-2xl border border-[var(--border)] bg-[var(--surface-strong)] px-4 text-start text-lg font-bold transition hover:border-[var(--primary)] disabled:opacity-60"
              >
                {option}
              </button>
            </li>
          ))}
        </ul>
      ) : (
        <form
          onSubmit={(event) => {
            event.preventDefault();
            if (text.trim() && !busy) onSubmit(text);
          }}
          className="space-y-3"
        >
          <label htmlFor="answer" className="sr-only">
            إجابتك
          </label>
          <input
            id="answer"
            ref={input}
            value={text}
            onChange={(event) => setText(event.target.value)}
            lang={answerIsEnglish ? "en" : "ar"}
            dir={answerIsEnglish ? "ltr" : "rtl"}
            autoComplete="off"
            autoCapitalize="none"
            autoCorrect="off"
            spellCheck={false}
            enterKeyHint="done"
            placeholder={answerIsEnglish ? "اكتب هنا بالإنجليزي" : "اكتب هنا بالعربي"}
            className="min-h-14 w-full rounded-2xl border border-[var(--border)] bg-[var(--surface-strong)] px-4 text-xl font-bold text-[var(--ink)] placeholder:text-base placeholder:font-normal placeholder:text-[var(--ink-soft)]"
          />
          <Button type="submit" block loading={busy} disabled={!text.trim()}>
            تأكيد
          </Button>
        </form>
      )}
    </div>
  );
}
