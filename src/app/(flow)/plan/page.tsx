import type { Metadata } from "next";
import { requireProfile } from "@/lib/session";
import { rankByKey } from "@/features/placement/ranks";
import { PlanPicker } from "./plan-picker";

export const metadata: Metadata = { title: "خطتك الأسبوعية" };

export default async function PlanPage() {
  const profile = await requireProfile();
  const suggested = rankByKey(profile.rank_key)?.weeklyTarget ?? 100;
  return <PlanPicker suggested={suggested} current={profile.onboarded ? profile.weekly_target : null} />;
}
