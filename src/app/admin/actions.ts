"use server";

import { revalidatePath } from "next/cache";
import { checkImport, wordSchema } from "@/features/admin/import-schema";
import { actionAdmin } from "@/lib/session";
import { adminClient } from "@/lib/supabase/admin";

export interface ImportState {
  errors?: string[];
  message?: string;
}

/** New words always enter the review queue. Existing words are never overwritten silently. */
export async function importWordsAction(_previous: ImportState, formData: FormData): Promise<ImportState> {
  await actionAdmin();
  const check = checkImport(String(formData.get("json") ?? ""));
  if (!check.ok || !check.value) return { errors: check.errors };
  const { unit_id, unit, words } = check.value;
  const db = adminClient();

  const { data: existingUnit } = await db.from("units").select("id").eq("id", unit_id).maybeSingle();
  if (!existingUnit) {
    if (!unit) return { errors: ["الوحدة دي مش موجودة. ضيف حقل unit فيه grade وterm وtitle_ar وtitle_en."] };
    const { lessons: _lessons, grade, term, level, ...fields } = unit;
    const { error } = await db.from("units").insert({
      id: unit_id,
      track: grade ? "curriculum" : "remedial",
      grade: grade ?? null,
      term: term ?? null,
      level: level ?? null,
      ...fields,
    });
    if (error) return { errors: ["معرفناش ننشئ الوحدة."] };
  }

  const lessons = unit?.lessons ?? [];
  if (lessons.length > 0) {
    const { data: owners } = await db.from("lessons").select("id, unit_id").in("id", lessons.map((lesson) => lesson.id));
    const clash = (owners ?? []).find((row) => row.unit_id !== unit_id);
    if (clash) return { errors: [`الدرس ${clash.id} تابع لوحدة تانية.`] };
    const { error } = await db.from("lessons").upsert(lessons.map((lesson, index) => ({ id: lesson.id, unit_id, title_ar: lesson.title_ar, title_en: lesson.title_en, sort: lesson.sort ?? index + 1 })));
    if (error) return { errors: ["معرفناش نحفظ الدروس."] };
  }
  const { data: lessonRows } = await db.from("lessons").select("id").eq("unit_id", unit_id);
  const knownLessons = new Set((lessonRows ?? []).map((row) => String(row.id)));
  const unknown = words.map((word) => word.lesson).filter((lesson): lesson is string => Boolean(lesson) && !knownLessons.has(lesson as string));
  if (unknown.length > 0) return { errors: [`دروس مش موجودة في الوحدة: ${[...new Set(unknown)].slice(0, 5).join("، ")}`] };

  const { data: already } = await db.from("words").select("term, sort").eq("unit_id", unit_id);
  const taken = new Set((already ?? []).map((row) => String(row.term).toLowerCase()));
  const lastSort = Math.max(0, ...(already ?? []).map((row) => Number(row.sort) || 0));
  const fresh = words.filter((word) => !taken.has(word.term.toLowerCase()));
  const existing = words.filter((word) => taken.has(word.term.toLowerCase()));
  if (fresh.length > 0) {
    const rows = fresh.map(({ lesson, ...word }, index) => ({ ...word, unit_id, lesson_id: lesson, sort: lastSort + index + 1, status: "review" }));
    const { error } = await db.from("words").insert(rows);
    if (error) return { errors: ["معرفناش نحفظ الكلمات. جرّب تاني."] };
  }

  // Updating keeps each word's status, so a published word stays published.
  let updated = 0;
  if (formData.get("update") === "on") {
    for (const word of existing) {
      const { term, lesson, ...rest } = word;
      const fields = lesson ? { ...rest, lesson_id: lesson } : rest;
      const { data: rows } = await db.from("words").update(fields).eq("unit_id", unit_id).ilike("term", term.replace(/[%_\\]/g, "\\$&")).select("id");
      updated += rows?.length ?? 0;
    }
  }
  revalidatePath("/admin", "layout");
  const skipped = existing.length - updated;
  const parts = [`اتضاف ${fresh.length} كلمة للمراجعة`];
  if (updated > 0) parts.push(`واتحدّث ${updated} كلمة موجودة`);
  if (skipped > 0) parts.push(`وتخطينا ${skipped} موجودة قبل كده`);
  return { message: `${parts.join("، ")}.` };
}

const STATUSES = ["draft", "review", "published"] as const;
type Status = (typeof STATUSES)[number];

export async function setUnitStatusAction(unitId: string, from: Status, to: Status): Promise<void> {
  await actionAdmin();
  if (!STATUSES.includes(from) || !STATUSES.includes(to)) throw new Error("BAD_STATUS");
  await adminClient().from("words").update({ status: to }).eq("unit_id", unitId).eq("status", from);
  revalidatePath("/admin", "layout");
}

export async function setWordStatusAction(wordId: string, to: Status): Promise<void> {
  await actionAdmin();
  if (!STATUSES.includes(to)) throw new Error("BAD_STATUS");
  await adminClient().from("words").update({ status: to }).eq("id", wordId);
  revalidatePath("/admin", "layout");
}

export async function updateWordAction(wordId: string, input: unknown): Promise<{ error?: string }> {
  await actionAdmin();
  const parsed = wordSchema.safeParse(input);
  if (!parsed.success) return { error: parsed.error.issues[0]?.message ?? "في حقل مش مظبوط." };
  const { lesson: _lesson, ...fields } = parsed.data;
  const { error } = await adminClient().from("words").update(fields).eq("id", wordId);
  if (error) return { error: /duplicate|unique/i.test(error.message) ? "الكلمة دي موجودة بالفعل في نفس الوحدة." : "معرفناش نحفظ التعديل." };
  revalidatePath("/admin", "layout");
  return {};
}

/** Deleting a word also deletes every student's progress on it. */
export async function deleteWordAction(wordId: string): Promise<void> {
  await actionAdmin();
  await adminClient().from("words").delete().eq("id", wordId);
  revalidatePath("/admin", "layout");
}

export async function deleteUnitAction(unitId: string): Promise<void> {
  await actionAdmin();
  await adminClient().from("units").delete().eq("id", unitId);
  revalidatePath("/admin", "layout");
}

export async function setHiddenAction(userId: string, hidden: boolean): Promise<void> {
  await actionAdmin();
  await adminClient().from("profiles").update({ hidden_from_ranking: hidden }).eq("id", userId);
  revalidatePath("/admin/students");
}

const LEVELS = ["all", "A1", "A2", "B1", "grade-1", "grade-2", "grade-3"] as const;

/** Moves every word of a level (or of all levels) from one status to another in one step. */
export async function setLevelStatusAction(level: (typeof LEVELS)[number], from: Status, to: Status): Promise<void> {
  await actionAdmin();
  if (!LEVELS.includes(level) || !STATUSES.includes(from) || !STATUSES.includes(to)) throw new Error("BAD_INPUT");
  const db = adminClient();
  let query = db.from("units").select("id");
  if (level.startsWith("grade-")) query = query.eq("track", "curriculum").eq("grade", Number(level.slice(6)));
  else if (level !== "all") query = query.eq("level", level);
  const { data } = await query;
  const ids = (data ?? []).map((unit) => unit.id as string);
  for (let start = 0; start < ids.length; start += 50) {
    await db.from("words").update({ status: to }).eq("status", from).in("unit_id", ids.slice(start, start + 50));
  }
  revalidatePath("/admin", "layout");
}
