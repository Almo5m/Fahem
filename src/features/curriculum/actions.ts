"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { z } from "zod";
import { actionUser } from "@/lib/session";
import { adminClient } from "@/lib/supabase/admin";

/** The student picks the unit to study from. It must be a curriculum unit of their own grade. */
export async function startUnitAction(unitId: string): Promise<void> {
  const profile = await actionUser();
  const id = z.string().min(2).max(30).parse(unitId);
  const db = adminClient();
  const { data: unit } = await db.from("units").select("id").eq("id", id).eq("track", "curriculum").eq("grade", profile.grade).maybeSingle();
  if (!unit) throw new Error("UNIT_NOT_FOUND");
  await db.from("profiles").update({ current_unit: id }).eq("id", profile.id);
  revalidatePath("/", "layout");
  redirect("/today");
}
