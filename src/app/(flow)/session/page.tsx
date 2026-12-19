import type { Metadata } from "next";
import { buildSession } from "@/features/study/data";
import { requireOnboarded } from "@/lib/session";
import { createUserClient } from "@/lib/supabase/server";
import { SessionFlow } from "./session-flow";

export const metadata: Metadata = { title: "الجلسة" };

export default async function SessionPage() {
  const profile = await requireOnboarded();
  const payload = await buildSession(await createUserClient(), profile);
  return <SessionFlow payload={payload} showBo={profile.show_bo} name={profile.display_name} />;
}
