import type { Metadata } from "next";
import { gradeLabel } from "@/features/curriculum/curriculum";
import { requireOnboarded } from "@/lib/session";
import { createUserClient } from "@/lib/supabase/server";
import { RankingView, type RankRow } from "./ranking-view";

export const metadata: Metadata = { title: "الترتيب" };

const TOP = 50;

export default async function RankingPage({ searchParams }: { searchParams: Promise<{ period?: string }> }) {
  const profile = await requireOnboarded();
  const { period: requested } = await searchParams;
  const period = requested === "all" ? "all" : "week";
  const db = await createUserClient();
  const { data, error } = await db.rpc("leaderboard", { p_period: period });
  const rows = ((data ?? []) as RankRow[]).map((row) => ({ ...row, place: Number(row.place), points: Number(row.points), mastered: Number(row.mastered) }));
  const visible = rows.filter((row) => row.place <= TOP || row.is_me);

  return <RankingView grade={gradeLabel(profile.grade)} period={period} rows={visible} failed={Boolean(error)} />;
}
