import "server-only";
import type { SupabaseClient } from "@supabase/supabase-js";
import { verdictFor } from "@/features/answers/verdict";
import type { ExerciseKind } from "@/features/points/points";
import { loadCatalog, loadWordsByIds } from "@/features/study/data";
import { buildPrompt, type PromptItem } from "@/features/study/prompts";
import { hashSeed, pickPlacementWords, scorePlacement, seededRandom, type PlacementAnswer, type PlacementScore } from "./placement";
import { RANKS } from "./ranks";

const KIND_CYCLE: ExerciseKind[] = ["ar2en", "mcq", "en2ar"];

export interface PlacementSubmission {
  wordId: string;
  kind: ExerciseKind;
  answer: string;
}

/** The same student always gets the same test, so refreshing the page does not change the questions. */
export async function getPlacementTest(db: SupabaseClient, userId: string): Promise<PromptItem[]> {
  const catalog = await loadCatalog(db);
  const picked = pickPlacementWords(catalog, hashSeed(userId));
  const random = seededRandom(hashSeed(`${userId}:options`));
  return picked.map((word, index) => buildPrompt(word, KIND_CYCLE[index % KIND_CYCLE.length], catalog, random));
}

export interface PlacementOutcome extends PlacementScore {
  suggestedTarget: number;
}

export async function gradePlacement(db: SupabaseClient, userId: string, submissions: PlacementSubmission[]): Promise<PlacementOutcome> {
  const catalog = await loadCatalog(db);
  const expected = pickPlacementWords(catalog, hashSeed(userId));
  const expectedIds = new Set(expected.map((word) => word.id));
  const words = await loadWordsByIds(db, expected.map((word) => word.id));
  const submittedByWord = new Map<string, PlacementSubmission>();
  for (const submission of submissions) {
    if (expectedIds.has(submission.wordId) && !submittedByWord.has(submission.wordId)) submittedByWord.set(submission.wordId, submission);
  }

  // Every question of the test counts; a skipped one is simply wrong.
  const answers: PlacementAnswer[] = expected.map((candidate) => {
    const submission = submittedByWord.get(candidate.id);
    const word = words.get(candidate.id);
    const correct = Boolean(submission && word && verdictFor(submission.kind, submission.answer, word).correct);
    return { level: candidate.level, correct };
  });

  const result = scorePlacement(answers);
  await db.from("placement_results").insert({ user_id: userId, score: result.score, total: result.total, percent: result.percent, rank_key: result.rankKey });
  await db.from("profiles").update({ rank_key: result.rankKey }).eq("id", userId);
  const rank = RANKS.find((item) => item.key === result.rankKey) ?? RANKS[0];
  return { ...result, suggestedTarget: rank.weeklyTarget };
}
