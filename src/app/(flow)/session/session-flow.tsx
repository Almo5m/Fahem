"use client";

import Link from "next/link";
import { useCallback, useMemo, useState } from "react";
import { BoRobot } from "@/components/bo/bo-robot";
import { Button } from "@/components/ui/button";
import { BackIcon, MicIcon, SpeakerIcon } from "@/components/ui/icons";
import { ProgressBar } from "@/components/ui/progress-bar";
import { ExerciseView } from "@/components/study/exercise-view";
import { FeedbackPanel } from "@/components/study/feedback-panel";
import { useListening, useSpeech } from "@/components/study/use-speech";
import { boLine, type LineContext } from "@/features/bo/lines";
import { answerAction, completeSessionAction, learnWordAction, loadQuizAction, type AnswerResult, type CompleteResult } from "@/features/study/actions";
import type { LearnCard, SessionPayload } from "@/features/study/data";
import type { PromptItem } from "@/features/study/prompts";

type Phase = "review" | "learn" | "quiz";

type Task = { kind: "exercise"; phase: Phase; item: PromptItem; retried: boolean } | { kind: "card"; card: LearnCard };

interface Feedback {
  result: AnswerResult;
  message: string;
  englishReveal: boolean;
}

interface Totals {
  asked: number;
  correct: number;
  points: number;
  mastered: number;
}

const PHASE_LABEL: Record<Phase, string> = { review: "مراجعة", learn: "كلمة جديدة", quiz: "اختبار قصير" };
const ENGLISH_REVEAL = new Set<PromptItem["kind"]>(["ar2en", "listening", "pronunciation"]);
const CONNECTION_ERROR = "حصلت مشكلة في الاتصال. تأكد من النت وجرّب تاني.";

function initialQueue(payload: SessionPayload): Task[] {
  const reviews: Task[] = payload.reviews.map((item) => ({ kind: "exercise", phase: "review", item, retried: false }));
  const learning: Task[] = payload.learn.flatMap((card): Task[] => [
    { kind: "card", card },
    { kind: "exercise", phase: "learn", item: card.check, retried: false },
  ]);
  return [...reviews, ...learning];
}

function CardView({ card, busy, onContinue, seed }: { card: LearnCard; busy: boolean; onContinue: () => void; seed: number }) {
  const { supported: speechSupported, speak } = useSpeech();
  const { supported: micSupported, listening, listen } = useListening();
  const [pronunciation, setPronunciation] = useState<string | null>(null);

  async function tryPronunciation() {
    setPronunciation(null);
    const heard = await listen();
    if (heard === null) {
      setPronunciation("معرفتش أسمعك. جرّب تاني في مكان هادي.");
      return;
    }
    try {
      const result = await answerAction({ wordId: card.wordId, kind: "pronunciation", phase: "learn", answer: heard });
      setPronunciation(result.correct ? `نطقك مظبوط${result.points ? ` (+${result.points})` : ""}` : `سمعتك بتقول "${heard}". جرّب تاني.`);
    } catch {
      setPronunciation(CONNECTION_ERROR);
    }
  }

  return (
    <div className="rise space-y-5">
      <p className="text-sm font-bold text-[var(--ink-soft)]">{boLine("learn", seed).text}</p>
      {card.situationEn || card.situationAr ? (
        <section className="card space-y-2 p-5" aria-label="الموقف">
          <p className="text-xs font-black text-[var(--primary)]">الموقف</p>
          {card.situationEn ? (
            <p lang="en" className="ltr text-xl font-bold leading-snug">
              {card.situationEn}
            </p>
          ) : null}
          {card.situationAr ? <p className="text-[var(--ink-soft)]">{card.situationAr}</p> : null}
        </section>
      ) : null}
      <section className="card-flat space-y-2 p-5">
        <div className="flex items-center justify-between gap-3">
          <p lang="en" className="ltr text-4xl font-black">
            {card.term}
          </p>
          <span className="rounded-full bg-[var(--primary-soft)] px-3 py-1 text-xs font-black text-[var(--primary)]">{card.pos}</span>
        </div>
        <p className="text-2xl font-black text-[var(--good)]">{card.meaningAr}</p>
        {card.synonyms.length > 0 ? (
          <p lang="en" className="ltr text-sm font-semibold text-[var(--ink-soft)]">
            ≈ {card.synonyms.join(" · ")}
          </p>
        ) : null}
        <div className="flex flex-wrap gap-2 pt-2">
          <Button variant="secondary" disabled={!speechSupported} onClick={() => speak(card.situationEn ?? card.term)} type="button">
            <SpeakerIcon size={20} />
            اسمعها
          </Button>
          {micSupported ? (
            <Button variant="secondary" loading={listening} onClick={tryPronunciation} type="button">
              <MicIcon size={20} />
              جرّب النطق
            </Button>
          ) : null}
        </div>
        {pronunciation ? (
          <p role="status" className="text-sm font-semibold text-[var(--ink-soft)]">
            {pronunciation}
          </p>
        ) : null}
      </section>
      {card.memoryHook ? (
        <section className="card-flat space-y-1 p-4" aria-label="خطاف الذاكرة">
          <p className="text-xs font-black text-[var(--warn)]">اربطها في دماغك</p>
          <p className="font-semibold leading-relaxed">{card.memoryHook}</p>
        </section>
      ) : null}
      {card.extraExamples.length > 0 ? (
        <section className="card-flat space-y-3 p-4" aria-label="أمثلة شبيهة">
          <p className="text-xs font-black text-[var(--primary)]">أمثلة شبيهة</p>
          <ul className="space-y-2">
            {card.extraExamples.map((example) => (
              <li key={example.en}>
                <p lang="en" className="ltr font-bold">{example.en}</p>
                <p className="text-sm text-[var(--ink-soft)]">{example.ar}</p>
              </li>
            ))}
          </ul>
        </section>
      ) : null}
      <Button block loading={busy} onClick={onContinue}>
        فهمتها، اختبرني
      </Button>
    </div>
  );
}

export function SessionFlow({ payload, showBo, name }: { payload: SessionPayload; showBo: boolean; name: string }) {
  const [queue, setQueue] = useState<Task[]>(() => initialQueue(payload));
  const [stage, setStage] = useState<"working" | "done">("working");
  const [quizLoaded, setQuizLoaded] = useState(false);
  const [feedback, setFeedback] = useState<Feedback | null>(null);
  const [totals, setTotals] = useState<Totals>({ asked: 0, correct: 0, points: 0, mastered: 0 });
  const [doneCount, setDoneCount] = useState(0);
  const [planned, setPlanned] = useState(() => initialQueue(payload).length);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [summary, setSummary] = useState<CompleteResult | null>(null);

  const current = queue[0];
  const seed = useMemo(() => Number(payload.today.replaceAll("-", "")), [payload.today]);

  const finish = useCallback(async () => {
    setBusy(true);
    try {
      setSummary(await completeSessionAction());
    } catch {
      setSummary({ points: 0, streak: 0, total: 0 });
    }
    setStage("done");
    setBusy(false);
  }, []);

  /** Moves to the next task. When the review and learn parts are over, builds the quiz from today's new words. */
  const advance = useCallback(
    async (rest: Task[]) => {
      if (rest.length > 0) {
        setQueue(rest);
        return;
      }
      if (quizLoaded) {
        setQueue([]);
        await finish();
        return;
      }
      setBusy(true);
      try {
        const items = await loadQuizAction();
        setQuizLoaded(true);
        if (items.length === 0) {
          setQueue([]);
          await finish();
          return;
        }
        setPlanned((value) => value + items.length);
        setQueue(items.map((item): Task => ({ kind: "exercise", phase: "quiz", item, retried: false })));
      } catch {
        setError(CONNECTION_ERROR);
      }
      setBusy(false);
    },
    [finish, quizLoaded],
  );

  // A session with nothing queued goes straight to the quiz for any word learned earlier today.
  const [started, setStarted] = useState(false);
  if (!started && stage === "working" && queue.length === 0) {
    setStarted(true);
    void advance([]);
  }

  async function submit(answer: string) {
    if (!current || current.kind !== "exercise" || busy) return;
    setBusy(true);
    setError(null);
    try {
      const result = await answerAction({ wordId: current.item.wordId, kind: current.item.kind, phase: current.phase, answer });
      let context: LineContext = result.correct ? (result.close ? "almost" : "correct") : "wrong";
      if (result.mastered) context = "mastered";
      setFeedback({ result, message: boLine(context, seed + doneCount).text, englishReveal: ENGLISH_REVEAL.has(current.item.kind) });
      setTotals((value) => ({
        asked: value.asked + 1,
        correct: value.correct + (result.correct ? 1 : 0),
        points: value.points + result.points,
        mastered: value.mastered + (result.mastered ? 1 : 0),
      }));
      // A wrong answer comes back once at the end of its part, as practice.
      if (!result.correct && !current.retried && current.phase !== "learn") {
        setQueue((value) => [...value, { ...current, retried: true }]);
        setPlanned((value) => value + 1);
      }
    } catch {
      setError(CONNECTION_ERROR);
    }
    setBusy(false);
  }

  async function continueAfterFeedback() {
    setFeedback(null);
    setDoneCount((value) => value + 1);
    await advance(queue.slice(1));
  }

  async function continueAfterCard() {
    if (!current || current.kind !== "card" || busy) return;
    setBusy(true);
    setError(null);
    try {
      await learnWordAction(current.card.wordId);
      setDoneCount((value) => value + 1);
      setBusy(false);
      await advance(queue.slice(1));
      return;
    } catch {
      setError("معرفناش نحفظ الكلمة. جرّب تاني.");
    }
    setBusy(false);
  }

  if (stage === "done") {
    const accuracy = totals.asked === 0 ? 0 : Math.round((totals.correct / totals.asked) * 100);
    const finished = boLine("finished", seed);
    return (
      <main className="rise space-y-6 py-6 text-center">
        {showBo ? <BoRobot mood="happy" size={150} className="mx-auto" /> : null}
        <h1 className="text-3xl font-black">خلّصت الجلسة</h1>
        <p className="text-[var(--ink-soft)]">{finished.text}</p>
        <dl className="grid grid-cols-3 gap-3">
          <div className="card p-3">
            <dt className="text-xs text-[var(--ink-soft)]">إجابات صح</dt>
            <dd className="text-2xl font-black text-[var(--good)]">
              {totals.correct}/{totals.asked}
            </dd>
          </div>
          <div className="card p-3">
            <dt className="text-xs text-[var(--ink-soft)]">الدقة</dt>
            <dd className="text-2xl font-black">{accuracy}%</dd>
          </div>
          <div className="card p-3">
            <dt className="text-xs text-[var(--ink-soft)]">نقاط</dt>
            <dd className="text-2xl font-black text-[var(--primary)]">+{totals.points + (summary?.points ?? 0)}</dd>
          </div>
        </dl>
        {totals.mastered > 0 ? <p className="font-black text-[var(--good)]">{totals.mastered} كلمة بقت متقنة النهارده</p> : null}
        {summary && summary.streak > 0 ? <p className="text-sm font-bold text-[var(--warn)]">{summary.streak} أيام متتالية</p> : null}
        <Link href="/today" className="flex min-h-12 items-center justify-center rounded-full bg-[var(--primary)] px-6 font-black text-[var(--primary-ink)]">
          ارجع لصفحة اليوم
        </Link>
      </main>
    );
  }

  const phase: Phase = current?.kind === "card" ? "learn" : (current?.phase ?? "review");
  const preparingQuiz = !current && busy;

  return (
    <main className="space-y-5">
      <header className="space-y-3">
        <div className="flex items-center justify-between gap-3">
          <Link href="/today" className="flex min-h-11 items-center gap-1 text-sm font-bold text-[var(--ink-soft)]">
            <BackIcon size={18} />
            خروج
          </Link>
          <p className="rounded-full bg-[var(--primary-soft)] px-3 py-1 text-xs font-black text-[var(--primary)]">{PHASE_LABEL[phase]}</p>
        </div>
        <ProgressBar value={doneCount} max={Math.max(planned, 1)} label="تقدم الجلسة" />
      </header>

      {error ? (
        <p role="alert" className="rounded-2xl bg-[var(--bad-soft)] px-4 py-3 text-sm font-bold text-[var(--bad)]">
          {error}
        </p>
      ) : null}

      {preparingQuiz ? (
        <p className="py-16 text-center font-bold text-[var(--ink-soft)]">بجهّز لك الاختبار القصير...</p>
      ) : current?.kind === "card" ? (
        <CardView key={current.card.wordId} card={current.card} busy={busy} onContinue={continueAfterCard} seed={seed + doneCount} />
      ) : current?.kind === "exercise" ? (
        <div className="space-y-5">
          {showBo && !feedback ? (
            <div className="flex items-center gap-3">
              <BoRobot mood="thinking" size={64} />
              <p className="text-sm font-semibold text-[var(--ink-soft)]">{boLine("review", seed + doneCount, { name }).text}</p>
            </div>
          ) : null}
          {feedback ? (
            <FeedbackPanel result={feedback.result} message={feedback.message} isEnglishReveal={feedback.englishReveal} last={queue.length === 1 && quizLoaded} onNext={continueAfterFeedback} />
          ) : (
            <ExerciseView key={`${current.item.wordId}-${current.item.kind}-${current.retried}`} item={current.item} busy={busy} onSubmit={submit} />
          )}
        </div>
      ) : null}
    </main>
  );
}
