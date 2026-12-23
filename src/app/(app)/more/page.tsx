import Link from "next/link";
import type { Metadata } from "next";
import { signOutAction } from "@/app/(auth)/login/actions";
import { requireOnboarded } from "@/lib/session";
import { adminClient } from "@/lib/supabase/admin";
import { Settings } from "./settings";

export const metadata: Metadata = { title: "المزيد" };

export default async function MorePage() {
  const profile = await requireOnboarded();
  const { data } = await adminClient().from("parent_contacts").select("user_id").eq("user_id", profile.id).maybeSingle();

  return (
    <main className="space-y-6">
      <h1 className="text-3xl font-black">المزيد</h1>
      <Settings grade={profile.grade} name={profile.display_name} target={profile.weekly_target} showBo={profile.show_bo} hasParentPhone={Boolean(data)} />

      <nav aria-label="روابط" className="card divide-y divide-[var(--border)]">
        {profile.role === "admin" ? (
          <Link href="/admin" className="flex min-h-12 items-center px-4 font-bold">
            لوحة الإدارة
          </Link>
        ) : null}
        <Link href="/privacy" className="flex min-h-12 items-center px-4 font-bold">
          الخصوصية
        </Link>
        <Link href="/terms" className="flex min-h-12 items-center px-4 font-bold">
          شروط الاستخدام
        </Link>
      </nav>

      <form action={signOutAction}>
        <button type="submit" className="min-h-12 w-full rounded-full bg-[var(--primary-soft)] font-black text-[var(--primary)]">
          تسجيل الخروج
        </button>
      </form>
    </main>
  );
}
