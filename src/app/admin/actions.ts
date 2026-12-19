"use server";

import { revalidatePath } from "next/cache";
import { checkImport } from "@/features/admin/import-schema";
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
    if (!unit) return { errors: ["الوحدة دي مش موجودة. ضيف حقل unit فيه level وtitle_ar وtitle_en."] };
    const { error } = await db.from("units").insert({ id: unit_id, ...unit });
    if (error) return { errors: ["معرفناش ننشئ الوحدة."] };
  }

  const { data: already } = await db.from("words").select("term").eq("unit_id", unit_id);
  const taken = new Set((already ?? []).map((row) => String(row.term).toLowerCase()));
  const fresh = words.filter((word) => !taken.has(word.term.toLowerCase()));
  if (fresh.length > 0) {
    const { error } = await db.from("words").insert(fresh.map((word) => ({ ...word, unit_id, status: "review" })));
    if (error) return { errors: ["معرفناش نحفظ الكلمات. جرّب تاني."] };
  }
  revalidatePath("/admin", "layout");
  return { message: `اتضاف ${fresh.length} كلمة للمراجعة${words.length > fresh.length ? `، وتخطينا ${words.length - fresh.length} موجودة قبل كده` : ""}.` };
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

export async function updateWordAction(wordId: string, meaning: string, term: string): Promise<{ error?: string }> {
  await actionAdmin();
  const cleanTerm = term.trim();
  const cleanMeaning = meaning.trim();
  if (!cleanTerm || !cleanMeaning || cleanTerm.length > 80 || cleanMeaning.length > 200) return { error: "الكلمة والمعنى لازم يتكتبوا ومايزيدوش عن الحد." };
  const { error } = await adminClient().from("words").update({ term: cleanTerm, meaning_ar: cleanMeaning }).eq("id", wordId);
  if (error) return { error: "معرفناش نحفظ التعديل." };
  revalidatePath("/admin", "layout");
  return {};
}

export async function setHiddenAction(userId: string, hidden: boolean): Promise<void> {
  await actionAdmin();
  await adminClient().from("profiles").update({ hidden_from_ranking: hidden }).eq("id", userId);
  revalidatePath("/admin/students");
}

const LEVELS = ["all", "A1", "A2", "B1"] as const;

/** Moves every word of a level (or of all levels) from one status to another in one step. */
export async function setLevelStatusAction(level: (typeof LEVELS)[number], from: Status, to: Status): Promise<void> {
  await actionAdmin();
  if (!LEVELS.includes(level) || !STATUSES.includes(from) || !STATUSES.includes(to)) throw new Error("BAD_INPUT");
  const db = adminClient();
  let query = db.from("units").select("id");
  if (level !== "all") query = query.eq("level", level);
  const { data } = await query;
  const ids = (data ?? []).map((unit) => unit.id as string);
  for (let start = 0; start < ids.length; start += 50) {
    await db.from("words").update({ status: to }).eq("status", from).in("unit_id", ids.slice(start, start + 50));
  }
  revalidatePath("/admin", "layout");
}
