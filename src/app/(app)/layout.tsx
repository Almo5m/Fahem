import { AppNav } from "@/components/app-nav";
import { requireOnboarded } from "@/lib/session";

export default async function AppLayout({ children }: { children: React.ReactNode }) {
  await requireOnboarded();
  return (
    <div className="mx-auto min-h-dvh w-full max-w-lg px-4 pb-28 pt-5">
      {children}
      <AppNav />
    </div>
  );
}
