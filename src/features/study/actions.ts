"use server";

import type { SupabaseClient } from "@supabase/supabase-js";
import { z } from "zod";
import { revealFor, verdictFor } from "@/features/answers/verdict";
import { cairoDate, remainingNewWords } from "@/features/plan/weekly-plan";
import { computeStreak, DAILY_POINT_CAP, POINTS, pointsForAnswer, streakBonus } from "@/features/points/points";
import { applyReview, initialState, isDue, type SrsState } from "@/features/srs/scheduler";
import { buildQuiz } from "@/features/study/data";
import type { PromptItem } from "@/features/study/prompts";
import { actionUser } from "@/lib/session";
import { allow } from "@/lib/rate-limit";
import { adminClient } from "@/lib/supabase/admin";
import type { UserWordRow, Word } from "@/lib/types";

const answerSchema = z.object({
  wordId: z.string().uuid(),
  kind: z.enum(["ar2en", "en2ar", "mcq", "listening", "pronunciation"]),
  phase: z.enum(["review", "learn", "quiz"]),
  answer: z.string().max(200),
});

export interface AnswerResult {
  correct: boolean;
  /** Correct, but with a small typo that was forgiven. */
  close: boolean;
  reveal: string;
  points: number;
  mastered: boolean;
}

function toState(row: UserWordRow): SrsState {
  return {
    box: row.box,
    streak: row.streak,
    dueAt: row.due_at,
    correctCount: row.correct_count,
    wrongCount: row.wrong_count,
    mastered: row.mastered,
  };
}

async function pointsOn(db: SupabaseClient, userId: string, day: string): Promise<number> {
  const { data } = await db.from("point_events").select("points").eq("user_id", userId).eq("day", day);
  return (data ?? []).reduce((sum, row) => sum + (row.points as number), 0);
}

/** Inserts one award. The unique key (student, ref, day) makes repeats harmless; the daily cap stops farming. */
async function awardPoints(db: SupabaseClient, userId: string, day: string, ref: string, reason: string, points: number): Promise<number> {
  if (points <= 0) return 0;
  const allowed = Math.min(points, Math.max(0, DAILY_POINT_CAP - (await pointsOn(db, userId, day))));
  if (allowed <= 0) return 0;
  const { data } = await db
    .from("point_events")
    .upsert({ user_id: userId, points: allowed, reason, ref, day }, { onConflict: "user_id,ref,day", ignoreDuplicates: true })
    .select("id");
  return data && data.length > 0 ? allowed : 0;
}

async function bumpStudyDay(db: SupabaseClient, userId: string, day: string, change: { newWords?: number; reviews?: number }) {
  const { data } = await db.from("study_days").select("new_words, reviews").eq("user_id", userId).eq("day", day).maybeSingle();
  await db.from("study_days").upsert(
    {
      user_id: userId,
      day,
      new_words: (data?.new_words ?? 0) + (change.newWords ?? 0),
      reviews: (data?.reviews ?? 0) + (change.reviews ?? 0),
    },
    { onConflict: "user_id,day" },
  );
}

/** A student can only study and score on curriculum words of their own grade. */
async function assertWordInGrade(db: SupabaseClient, unitId: string, grade: number | null): Promise<void> {
  const { data } = await db.from("units").select("id").eq("id", unitId).eq("track", "curriculum").eq("grade", grade ?? -1).maybeSingle();
  if (!data) throw new Error("WORD_NOT_FOUND");
}

export async function answerAction(input: unknown): Promise<AnswerResult> {
  const profile = await actionUser();
  if (!allow(`answer:${profile.id}`, 90, 60_000)) throw new Error("TOO_MANY_REQUESTS");
  const { wordId, kind, phase, answer } = answerSchema.parse(input);
  const db = adminClient();
  const now = new Date();
  const today = cairoDate(now);

  const { data: wordRow } = await db.from("words").select("*").eq("id", wordId).eq("status", "published").maybeSingle();
  if (!wordRow) throw new Error("WORD_NOT_FOUND");
  const word = wordRow as Word;
  await assertWordInGrade(db, word.unit_id, profile.grade);
  const verdict = verdictFor(kind, answer, word);

  const { data: priorRows } = await db.from("attempts").select("kind").eq("user_id", profile.id).eq("word_id", wordId).eq("day", today);
  const prior = priorRows ?? [];
  const firstOfKind = !prior.some((row) => row.kind === kind);
  const firstOfDay = prior.length === 0;
  await db.from("attempts").insert({ user_id: profile.id, word_id: wordId, kind, correct: verdict.correct, day: today });

  const { data: progressRow } = await db.from("user_words").select("*").eq("user_id", profile.id).eq("word_id", wordId).maybeSingle();
  const progress = progressRow as UserWordRow | null;

  let countsForProgress = true;
  let mastered = false;

  if (phase === "review") {
    if (!progress) throw new Error("NOT_LEARNED");
    const state = toState(progress);
    countsForProgress = isDue(state, now);
    if (firstOfDay) {
      const result = applyReview(state, verdict.correct, now);
      mastered = result.becameMastered;
      await db
        .from("user_words")
        .update({
          box: result.state.box,
          streak: result.state.streak,
          due_at: result.state.dueAt,
          correct_count: result.state.correctCount,
          wrong_count: result.state.wrongCount,
          mastered: result.state.mastered,
          last_reviewed_at: now.toISOString(),
        })
        .eq("user_id", profile.id)
        .eq("word_id", wordId);
      await bumpStudyDay(db, profile.id, today, { reviews: 1 });
    }
  } else {
    countsForProgress = progress?.learned_on === today;
  }

  let points = 0;
  const earned = pointsForAnswer(kind, verdict.correct, firstOfKind, countsForProgress);
  points += await awardPoints(db, profile.id, today, `${kind}:${wordId}`, kind, earned);
  if (mastered) points += await awardPoints(db, profile.id, today, `mastered:${wordId}`, "mastered", POINTS.masteredBonus);

  return { correct: verdict.correct, close: verdict.correct && !verdict.exact, reveal: revealFor(kind, word), points, mastered };
}

/** Called when the student moves on from a new-word card. The word then enters the review schedule. */
export async function learnWordAction(wordId: string): Promise<{ ok: true }> {
  const profile = await actionUser();
  const id = z.string().uuid().parse(wordId);
  const db = adminClient();
  const now = new Date();
  const today = cairoDate(now);

  const { data: existing } = await db.from("user_words").select("word_id").eq("user_id", profile.id).eq("word_id", id).maybeSingle();
  if (existing) return { ok: true };

  const { data: word } = await db.from("words").select("id, unit_id").eq("id", id).eq("status", "published").maybeSingle();
  if (!word) throw new Error("WORD_NOT_FOUND");
  await assertWordInGrade(db, word.unit_id, profile.grade);

  const { data: day } = await db.from("study_days").select("new_words").eq("user_id", profile.id).eq("day", today).maybeSingle();
  if (remainingNewWords(profile.weekly_target, today, day?.new_words ?? 0) <= 0) throw new Error("QUOTA_REACHED");

  const state = initialState(now);
  const { error } = await db.from("user_words").insert({
    user_id: profile.id,
    word_id: id,
    box: state.box,
    streak: state.streak,
    due_at: state.dueAt,
    correct_count: 0,
    wrong_count: 0,
    mastered: false,
    learned_on: today,
  });
  if (error) return { ok: true };
  await bumpStudyDay(db, profile.id, today, { newWords: 1 });
  return { ok: true };
}

export async function loadQuizAction(): Promise<PromptItem[]> {
  const profile = await actionUser();
  return buildQuiz(adminClient(), profile);
}

export interface CompleteResult {
  points: number;
  streak: number;
  total: number;
}

export async function completeSessionAction(): Promise<CompleteResult> {
  const profile = await actionUser();
  const db = adminClient();
  const today = cairoDate(new Date());

  const { data: days } = await db.from("study_days").select("day, new_words, reviews").eq("user_id", profile.id).order("day", { ascending: false }).limit(400);
  const rows = days ?? [];
  const todayRow = rows.find((row) => row.day === today);
  const active = rows.filter((row) => row.new_words + row.reviews > 0).map((row) => row.day as string);
  const streak = computeStreak(active, today);
  if (!todayRow || todayRow.new_words + todayRow.reviews === 0) return { points: 0, streak, total: await pointsOn(db, profile.id, today) };

  let points = await awardPoints(db, profile.id, today, `session:${today}`, "session", POINTS.sessionComplete);
  points += await awardPoints(db, profile.id, today, `streak:${today}`, "streak", streakBonus(streak));
  return { points, streak, total: await pointsOn(db, profile.id, today) };
}
