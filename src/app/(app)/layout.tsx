import { AppShell } from "@/components/app-shell";
import { gradeLabel } from "@/features/curriculum/curriculum";
import { requireOnboarded } from "@/lib/session";

export default async function AppLayout({ children }: { children: React.ReactNode }) {
  const profile = await requireOnboarded();
  return (
    <AppShell user={{ name: profile.display_name, grade: gradeLabel(profile.grade), isAdmin: profile.role === "admin" }}>{children}</AppShell>
  );
}
