import { Button } from "@/components/ui/button";
import { CheckIcon, CloseIcon } from "@/components/ui/icons";
import type { AnswerResult } from "@/features/study/actions";

interface FeedbackPanelProps {
  result: AnswerResult;
  message: string;
  isEnglishReveal: boolean;
  last: boolean;
  onNext: () => void;
}

/** Shows the verdict with an icon and words, never color alone, plus the right answer. */
export function FeedbackPanel({ result, message, isEnglishReveal, last, onNext }: FeedbackPanelProps) {
  return (
    <div role="status" className={`rise space-y-4 rounded-3xl p-5 ${result.correct ? "bg-[var(--good-soft)]" : "bg-[var(--bad-soft)]"}`}>
      <div className={`flex items-center gap-2 text-lg font-black ${result.correct ? "text-[var(--good)]" : "text-[var(--bad)]"}`}>
        {result.correct ? <CheckIcon size={24} /> : <CloseIcon size={24} />}
        <span>{result.correct ? "صح" : "غلط"}</span>
        {result.points > 0 ? <span className="ms-auto text-base">+{result.points} نقطة</span> : null}
      </div>
      <p className="text-sm font-semibold text-[var(--ink)]">{message}</p>
      <div>
        <p className="text-sm text-[var(--ink-soft)]">الإجابة الصح</p>
        <p lang={isEnglishReveal ? "en" : "ar"} dir={isEnglishReveal ? "ltr" : "rtl"} className={`text-2xl font-black ${isEnglishReveal ? "ltr" : ""}`}>
          {result.reveal}
        </p>
      </div>
      {result.mastered ? <p className="rounded-xl bg-[var(--surface-strong)] px-3 py-2 text-sm font-black text-[var(--good)]">الكلمة دي بقت متقنة. +20 نقطة</p> : null}
      <Button block onClick={onNext}>
        {last ? "خلّصنا" : "كمّل"}
      </Button>
    </div>
  );
}
