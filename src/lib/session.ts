import "server-only";
import { cache } from "react";
import { redirect } from "next/navigation";
import { adminClient } from "@/lib/supabase/admin";
import { createUserClient } from "@/lib/supabase/server";
import type { Profile } from "@/lib/types";

export const getUser = cache(async () => {
  const supabase = await createUserClient();
  const { data } = await supabase.auth.getUser();
  return data.user;
});

export const getProfile = cache(async (): Promise<Profile | null> => {
  const user = await getUser();
  if (!user) return null;
  const supabase = await createUserClient();
  const { data } = await supabase.from("profiles").select("*").eq("id", user.id).maybeSingle();
  if (data) return data as Profile;

  // The signup trigger normally creates the row; this covers the rare delay.
  const fallbackName = String(user.user_metadata?.full_name ?? user.user_metadata?.name ?? "").slice(0, 60);
  const { data: created } = await adminClient().from("profiles").upsert({ id: user.id, display_name: fallbackName }, { onConflict: "id" }).select("*").single();
  return (created as Profile | null) ?? null;
});

export async function requireProfile(): Promise<Profile> {
  const profile = await getProfile();
  if (!profile) redirect("/login");
  return profile;
}

/** For pages inside the app: the student must have finished the first-run flow. */
export async function requireOnboarded(): Promise<Profile> {
  const profile = await requireProfile();
  if (!profile.onboarded || profile.grade === null) redirect("/start");
  return profile;
}

export async function requireAdmin(): Promise<Profile> {
  const profile = await requireProfile();
  if (profile.role !== "admin") redirect("/");
  return profile;
}

/** For server actions: returns the verified user id and profile, or throws. */
export async function actionUser(): Promise<Profile> {
  const profile = await getProfile();
  if (!profile) throw new Error("UNAUTHENTICATED");
  return profile;
}

export async function actionAdmin(): Promise<Profile> {
  const profile = await actionUser();
  if (profile.role !== "admin") throw new Error("FORBIDDEN");
  return profile;
}
