import { AppNav, type NavUser } from "@/components/app-nav";

/** Side panel on wide screens, bottom bar on phones. The page content gets a readable width of its own. */
export function AppShell({ user, children }: { user: NavUser; children: React.ReactNode }) {
  return (
    <div className="min-h-dvh md:flex">
      <AppNav user={user} />
      <div className="min-w-0 flex-1">
        <div className="mx-auto w-full max-w-5xl px-4 pb-28 pt-5 md:px-8 md:pb-12 md:pt-8">{children}</div>
      </div>
    </div>
  );
}
