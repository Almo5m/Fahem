import type { Metadata } from "next";
import { signOutAction } from "@/app/(auth)/login/actions";
import { requireOnboarded } from "@/lib/session";
import { adminClient } from "@/lib/supabase/admin";
import { MoreView } from "./more-view";

export const metadata: Metadata = { title: "المزيد" };

export default async function MorePage() {
  const profile = await requireOnboarded();
  const { data } = await adminClient().from("parent_contacts").select("user_id").eq("user_id", profile.id).maybeSingle();

  return (
    <MoreView
      name={profile.display_name}
      grade={profile.grade}
      target={profile.weekly_target}
      showBo={profile.show_bo}
      hasParentPhone={Boolean(data)}
      isAdmin={profile.role === "admin"}
      signOut={signOutAction}
    />
  );
}
