import type { Metadata } from "next";
import { boLine, type LineContext } from "@/features/bo/lines";
import { getDashboard } from "@/features/study/data";
import { requireOnboarded } from "@/lib/session";
import { createUserClient } from "@/lib/supabase/server";
import { TodayView } from "./today-view";

export const metadata: Metadata = { title: "اليوم" };

export default async function TodayPage() {
  const profile = await requireOnboarded();
  const now = new Date();
  const dashboard = await getDashboard(await createUserClient(), profile, now);

  const newToday = Math.min(dashboard.remainingNew, dashboard.availableNew);
  const nothingLeft = dashboard.dueCount === 0 && newToday === 0;
  const isRestDay = dashboard.quota === 0;

  let context: LineContext = "greeting";
  if (nothingLeft) context = dashboard.studiedToday ? "allDone" : isRestDay ? "restDay" : "allDone";
  else if (dashboard.streak >= 3 && dashboard.studiedToday) context = "streak";
  const line = boLine(context, Number(dashboard.today.replaceAll("-", "")), { name: profile.display_name, days: dashboard.streak });

  return <TodayView name={profile.display_name} now={now} showBo={profile.show_bo} dashboard={dashboard} line={line} />;
}
