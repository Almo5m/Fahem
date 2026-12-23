"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { z } from "zod";
import { parseGrade } from "@/features/curriculum/curriculum";
import { clampTarget } from "@/features/plan/weekly-plan";
import { normalizePhone } from "@/lib/phone";
import { actionUser } from "@/lib/session";
import { adminClient } from "@/lib/supabase/admin";

export interface StartFormState {
  error?: string;
}

const nameSchema = z.string().trim().min(2, "اكتب اسمك، حرفين على الأقل").max(60, "الاسم طويل، اكتبه في 60 حرف أو أقل");

export async function saveStartAction(_previous: StartFormState, formData: FormData): Promise<StartFormState> {
  const profile = await actionUser();
  const name = nameSchema.safeParse(formData.get("name"));
  if (!name.success) return { error: name.error.issues[0].message };

  const grade = parseGrade(formData.get("grade"));
  if (!grade) return { error: "اختار صفك الدراسي." };

  const db = adminClient();
  const rawPhone = String(formData.get("parentPhone") ?? "").trim();
  if (rawPhone) {
    if (formData.get("parentConsent") !== "on") return { error: "عشان نحفظ رقم ولي الأمر لازم توافق إنه يوصله تقرير أسبوعي. علّم على المربع، أو سيب الرقم فاضي." };
    const phone = normalizePhone(rawPhone);
    if (!phone) return { error: "رقم ولي الأمر مش مظبوط. اكتبه زي 01012345678." };
    await db.from("parent_contacts").delete().eq("user_id", profile.id);
    const { error } = await db.from("parent_contacts").insert({ user_id: profile.id, phone });
    if (error) {
      console.error("parent_contacts insert failed:", error.message);
      return { error: "معرفناش نحفظ الرقم. جرّب تاني." };
    }
  }

  const { error } = await db.from("profiles").update({ display_name: name.data, grade, onboarded: true }).eq("id", profile.id);
  if (error) {
    console.error("profiles update failed:", error.message);
    return { error: "معرفناش نحفظ اسمك. جرّب تاني." };
  }
  revalidatePath("/", "layout");
  redirect("/today");
}

export async function savePlanAction(target: number): Promise<void> {
  const profile = await actionUser();
  const weeklyTarget = clampTarget(Number(target));
  await adminClient().from("profiles").update({ weekly_target: weeklyTarget }).eq("id", profile.id);
  revalidatePath("/", "layout");
  redirect("/today");
}

export async function updateGradeAction(value: number): Promise<{ error?: string }> {
  const profile = await actionUser();
  const grade = parseGrade(value);
  if (!grade) return { error: "الصف مش مظبوط." };
  if (grade === profile.grade) return {};
  // The unit chosen in the old grade means nothing in the new one. Progress on learned words is kept.
  await adminClient().from("profiles").update({ grade, current_unit: null }).eq("id", profile.id);
  revalidatePath("/", "layout");
  return {};
}

export async function updateNameAction(name: string): Promise<{ error?: string }> {
  const profile = await actionUser();
  const parsed = nameSchema.safeParse(name);
  if (!parsed.success) return { error: parsed.error.issues[0].message };
  await adminClient().from("profiles").update({ display_name: parsed.data }).eq("id", profile.id);
  revalidatePath("/", "layout");
  return {};
}

export async function updateTargetAction(target: number): Promise<void> {
  const profile = await actionUser();
  await adminClient().from("profiles").update({ weekly_target: clampTarget(Number(target)) }).eq("id", profile.id);
  revalidatePath("/", "layout");
}

export async function setBoVisibleAction(visible: boolean): Promise<void> {
  const profile = await actionUser();
  await adminClient().from("profiles").update({ show_bo: Boolean(visible) }).eq("id", profile.id);
  revalidatePath("/", "layout");
}

export async function removeParentPhoneAction(): Promise<void> {
  const profile = await actionUser();
  await adminClient().from("parent_contacts").delete().eq("user_id", profile.id);
  revalidatePath("/more");
}

/** Deletes the account and, through cascading deletes, every row that belongs to it. */
export async function deleteAccountAction(confirmation: string): Promise<{ error?: string }> {
  const profile = await actionUser();
  if (confirmation.trim() !== "احذف حسابي") return { error: "اكتب العبارة بالظبط عشان نتأكد إنك قصدت." };
  const { error } = await adminClient().auth.admin.deleteUser(profile.id);
  if (error) return { error: "معرفناش نحذف الحساب. جرّب تاني." };
  redirect("/login");
}
