import type { Metadata } from "next";
import { getPlacementTest } from "@/features/placement/server";
import { redirect } from "next/navigation";
import { REMEDIAL_TRACK } from "@/lib/features";
import { requireProfile } from "@/lib/session";
import { adminClient } from "@/lib/supabase/admin";
import { LevelTest } from "./level-test";

const RETAKE_AFTER_DAYS = 28;

export const metadata: Metadata = { title: "اختبار المستوى" };

export default async function LevelTestPage() {
  if (!REMEDIAL_TRACK) redirect("/today");
  const profile = await requireProfile();
  if (profile.onboarded) {
    const { data } = await adminClient().from("placement_results").select("created_at").eq("user_id", profile.id).order("created_at", { ascending: false }).limit(1);
    const last = data?.[0]?.created_at ? new Date(data[0].created_at).getTime() : 0;
    if (Date.now() - last < RETAKE_AFTER_DAYS * 86_400_000) redirect("/progress");
  }
  const items = await getPlacementTest(adminClient(), profile.id);
  return <LevelTest items={items} onboarded={profile.onboarded} />;
}
