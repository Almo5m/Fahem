import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { requireProfile } from "@/lib/session";
import { StartForm } from "./start-form";

export const metadata: Metadata = { title: "أهلاً بيك" };

export default async function StartPage() {
  const profile = await requireProfile();
  if (profile.onboarded && profile.grade !== null) redirect("/today");
  return (
    <main className="rise space-y-6">
      <header className="space-y-2">
        <h1 className="text-3xl font-black">أهلاً بيك في فاهم</h1>
        <p className="text-[var(--ink-soft)]">قولنا اسمك وصفك الدراسي، وهنجهزلك منهجك.</p>
      </header>
      <StartForm initialName={profile.display_name} initialGrade={profile.grade} />
    </main>
  );
}
