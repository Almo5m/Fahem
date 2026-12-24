import "server-only";
import type { SupabaseClient } from "@supabase/supabase-js";
import { orderCurriculumWords } from "@/features/curriculum/curriculum";
import { hashSeed, seededRandom } from "@/features/placement/placement";
import { cairoDate, quotaForDate, remainingNewWords, shiftDate, weekStart } from "@/features/plan/weekly-plan";
import { computeStreak } from "@/features/points/points";
import { composeSession, quizExercise, reviewExercise } from "@/features/session/compose";
import { buildPrompt, type PromptItem, type PromptWord } from "@/features/study/prompts";
import type { Profile, UserWordRow, Word } from "@/lib/types";

const PAGE = 1000;

export async function fetchAll<T>(page: (from: number, to: number) => PromiseLike<{ data: T[] | null; error: { message: string } | null }>): Promise<T[]> {
  const rows: T[] = [];
  for (let from = 0; ; from += PAGE) {
    const { data, error } = await page(from, from + PAGE - 1);
    if (error) throw new Error(error.message);
    rows.push(...(data ?? []));
    if (!data || data.length < PAGE) break;
  }
  return rows;
}

export interface CatalogWord extends PromptWord {
  unit_id: string;
  lessonId: string | null;
  lessonSort: number;
  wordSort: number;
}

export interface CurriculumUnit {
  id: string;
  term: 1 | 2;
  sort: number;
  title_ar: string;
  title_en: string;
}

export interface CurriculumLesson {
  id: string;
  unit_id: string;
  title_ar: string;
  sort: number;
}

export interface Curriculum {
  units: CurriculumUnit[];
  lessons: CurriculumLesson[];
  words: CatalogWord[];
}

/** The published words of one grade with their unit and lesson order. Paged because the API returns 1000 rows at most. */
export async function loadCurriculum(db: SupabaseClient, grade: number | null): Promise<Curriculum> {
  if (!grade) return { units: [], lessons: [], words: [] };
  const units = await fetchAll<CurriculumUnit>((from, to) =>
    db.from("units").select("id, term, sort, title_ar, title_en").eq("track", "curriculum").eq("grade", grade).order("id").range(from, to),
  );
  const unitIds = new Set(units.map((unit) => unit.id));
  const lessons = (
    await fetchAll<CurriculumLesson>((from, to) => db.from("lessons").select("id, unit_id, title_ar, sort").order("id").range(from, to))
  ).filter((lesson) => unitIds.has(lesson.unit_id));
  const lessonSort = new Map(lessons.map((lesson) => [lesson.id, lesson.sort]));
  const rows = await fetchAll<{ id: string; unit_id: string; lesson_id: string | null; sort: number; term: string; pos: string; meaning_ar: string }>((from, to) =>
    db.from("words").select("id, unit_id, lesson_id, sort, term, pos, meaning_ar").eq("status", "published").order("id").range(from, to),
  );
  const words = rows
    .filter((row) => unitIds.has(row.unit_id))
    .map((row) => ({
      id: row.id,
      unit_id: row.unit_id,
      term: row.term,
      pos: row.pos,
      meaning_ar: row.meaning_ar,
      group: row.unit_id,
      lessonId: row.lesson_id,
      lessonSort: row.lesson_id ? (lessonSort.get(row.lesson_id) ?? 0) : 0,
      wordSort: row.sort,
    }));
  return { units, lessons, words };
}

export async function loadCatalog(db: SupabaseClient, grade: number | null): Promise<CatalogWord[]> {
  return (await loadCurriculum(db, grade)).words;
}

export async function loadUserWords(db: SupabaseClient, userId: string): Promise<UserWordRow[]> {
  return fetchAll<UserWordRow>((from, to) => db.from("user_words").select("*").eq("user_id", userId).order("word_id").range(from, to));
}

export async function loadWordsByIds(db: SupabaseClient, ids: string[]): Promise<Map<string, Word>> {
  const map = new Map<string, Word>();
  for (let start = 0; start < ids.length; start += 200) {
    const { data, error } = await db.from("words").select("*").in("id", ids.slice(start, start + 200));
    if (error) throw new Error(error.message);
    for (const row of (data ?? []) as Word[]) map.set(row.id, row);
  }
  return map;
}

export interface WeekDay {
  date: string;
  learned: number;
  quota: number;
  state: "done" | "today" | "missed" | "upcoming" | "rest";
}

export interface Dashboard {
  today: string;
  dueCount: number;
  learnedToday: number;
  quota: number;
  remainingNew: number;
  availableNew: number;
  nextUnit: { id: string; title_ar: string; term: number; total: number; done: number } | null;
  streak: number;
  weekDays: WeekDay[];
  weekLearned: number;
  weeklyTarget: number;
  mastered: number;
  totalLearned: number;
  pointsToday: number;
  pointsWeek: number;
  studiedToday: boolean;
}

export async function getDashboard(db: SupabaseClient, profile: Profile, now = new Date()): Promise<Dashboard> {
  const today = cairoDate(now);
  const start = weekStart(today);

  const [userWords, curriculum, studyDays, points] = await Promise.all([
    loadUserWords(db, profile.id),
    loadCurriculum(db, profile.grade),
    fetchAll<{ day: string; new_words: number; reviews: number }>((from, to) =>
      db.from("study_days").select("day, new_words, reviews").eq("user_id", profile.id).gte("day", shiftDate(today, -400)).order("day").range(from, to),
    ),
    fetchAll<{ day: string; points: number }>((from, to) =>
      db.from("point_events").select("day, points").eq("user_id", profile.id).gte("day", start).order("id").range(from, to),
    ),
  ]);

  const catalog = curriculum.words;
  const learnedIds = new Set(userWords.map((row) => row.word_id));
  const nextWord = orderCurriculumWords(
    catalog.filter((word) => !learnedIds.has(word.id)),
    curriculum.units,
    profile.current_unit,
  )[0];
  const nextUnit = nextWord ? curriculum.units.find((unit) => unit.id === nextWord.unit_id) : undefined;
  const studyByDay = new Map(studyDays.map((row) => [row.day, row]));
  const learnedToday = studyByDay.get(today)?.new_words ?? 0;
  const quota = quotaForDate(profile.weekly_target, today);

  const weekDays: WeekDay[] = Array.from({ length: 7 }, (_, offset) => {
    const date = shiftDate(start, offset);
    const learned = studyByDay.get(date)?.new_words ?? 0;
    const dayQuota = quotaForDate(profile.weekly_target, date);
    let state: WeekDay["state"];
    if (dayQuota === 0) state = "rest";
    else if (date > today) state = "upcoming";
    else if (date === today) state = "today";
    else state = learned >= dayQuota ? "done" : "missed";
    return { date, learned, quota: dayQuota, state };
  });

  const activeDays = studyDays.filter((row) => row.new_words + row.reviews > 0).map((row) => row.day);
  const nowIso = now.toISOString();

  return {
    today,
    dueCount: userWords.filter((row) => row.due_at <= nowIso).length,
    learnedToday,
    quota,
    remainingNew: remainingNewWords(profile.weekly_target, today, learnedToday),
    availableNew: catalog.filter((word) => !learnedIds.has(word.id)).length,
    nextUnit: nextUnit
      ? {
          id: nextUnit.id,
          title_ar: nextUnit.title_ar,
          term: nextUnit.term,
          total: catalog.filter((word) => word.unit_id === nextUnit.id).length,
          done: catalog.filter((word) => word.unit_id === nextUnit.id && learnedIds.has(word.id)).length,
        }
      : null,
    streak: computeStreak(activeDays, today),
    weekDays,
    weekLearned: weekDays.reduce((sum, day) => sum + day.learned, 0),
    weeklyTarget: profile.weekly_target,
    mastered: userWords.filter((row) => row.mastered).length,
    totalLearned: userWords.length,
    pointsToday: points.filter((row) => row.day === today).reduce((sum, row) => sum + row.points, 0),
    pointsWeek: points.reduce((sum, row) => sum + row.points, 0),
    studiedToday: activeDays.includes(today),
  };
}

export interface LearnCard {
  wordId: string;
  term: string;
  pos: string;
  meaningAr: string;
  situationEn: string | null;
  situationAr: string | null;
  memoryHook: string | null;
  synonyms: string[];
  extraExamples: { en: string; ar: string }[];
  check: PromptItem;
}

export interface SessionPayload {
  today: string;
  reviews: PromptItem[];
  learn: LearnCard[];
}

export async function buildSession(db: SupabaseClient, profile: Profile, now = new Date()): Promise<SessionPayload> {
  const today = cairoDate(now);
  const [curriculum, userWords] = await Promise.all([loadCurriculum(db, profile.grade), loadUserWords(db, profile.id)]);
  const catalog = curriculum.words;
  const random = seededRandom(hashSeed(`${profile.id}:${today}`));
  const byId = new Map(catalog.map((word) => [word.id, word]));
  const learnedIds = new Set(userWords.map((row) => row.word_id));
  const nowIso = now.toISOString();

  const dueRows = userWords.filter((row) => row.due_at <= nowIso && byId.has(row.word_id)).sort((a, b) => a.due_at.localeCompare(b.due_at));
  const learnedToday = (await fetchAll<{ day: string; new_words: number }>((from, to) =>
    db.from("study_days").select("day, new_words").eq("user_id", profile.id).eq("day", today).range(from, to),
  ))[0]?.new_words ?? 0;

  const newCandidates = orderCurriculumWords(
    catalog.filter((word) => !learnedIds.has(word.id)),
    curriculum.units,
    profile.current_unit,
  );
  const { reviews, learn } = composeSession({
    dueWords: dueRows,
    newWords: newCandidates,
    newQuota: remainingNewWords(profile.weekly_target, today, learnedToday),
  });

  const reviewItems = reviews.map((row, position) => buildPrompt(byId.get(row.word_id)!, reviewExercise(row.box, position), catalog, random));

  const fullWords = await loadWordsByIds(db, learn.map((word) => word.id));
  const learnCards: LearnCard[] = learn.flatMap((candidate) => {
    const full = fullWords.get(candidate.id);
    if (!full) return [];
    return [
      {
        wordId: full.id,
        term: full.term,
        pos: full.pos,
        meaningAr: full.meaning_ar,
        situationEn: full.situation_en ?? full.example_en,
        situationAr: full.situation_ar ?? full.example_ar,
        memoryHook: full.memory_hook,
        synonyms: full.synonyms ?? [],
        extraExamples: full.extra_examples ?? [],
        check: buildPrompt(candidate, "mcq", catalog, random),
      },
    ];
  });

  return { today, reviews: reviewItems, learn: learnCards };
}

/** Quiz for the words learned today that have not been quizzed yet. Built when the student reaches the quiz. */
export async function buildQuiz(db: SupabaseClient, profile: Profile, now = new Date()): Promise<PromptItem[]> {
  const today = cairoDate(now);
  const [catalog, userWords, attempts] = await Promise.all([
    loadCatalog(db, profile.grade),
    loadUserWords(db, profile.id),
    fetchAll<{ word_id: string; kind: string }>((from, to) => db.from("attempts").select("word_id, kind").eq("user_id", profile.id).eq("day", today).order("id").range(from, to)),
  ]);
  const quizzed = new Set(attempts.filter((row) => row.kind === "ar2en" || row.kind === "en2ar").map((row) => row.word_id));
  const byId = new Map(catalog.map((word) => [word.id, word]));
  const random = seededRandom(hashSeed(`${profile.id}:${today}:quiz`));

  const words = userWords.filter((row) => row.learned_on === today && !quizzed.has(row.word_id) && byId.has(row.word_id));
  const items = words.map((row, position) => buildPrompt(byId.get(row.word_id)!, quizExercise(position), catalog, random));
  const listening = words.slice(0, 3).map((row) => buildPrompt(byId.get(row.word_id)!, "listening", catalog, random));
  return [...items, ...listening];
}
