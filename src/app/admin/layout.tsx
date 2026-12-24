import { BrandMark } from "@/components/app-nav";
import { requireAdmin } from "@/lib/session";
import { AdminNav } from "./admin-nav";

export default async function AdminLayout({ children }: { children: React.ReactNode }) {
  await requireAdmin();
  return (
    <div className="min-h-dvh">
      <header className="sticky top-0 z-20 border-b border-[var(--border)] bg-[var(--surface)]/95 backdrop-blur-xl">
        <div className="mx-auto flex w-full max-w-6xl flex-wrap items-center gap-x-6 gap-y-2 px-4 py-2.5 md:px-8">
          <div className="flex items-center gap-2.5">
            <BrandMark size={32} />
            <span className="text-lg font-black">إدارة فاهم</span>
          </div>
          <AdminNav />
        </div>
      </header>
      <div className="mx-auto w-full max-w-6xl px-4 py-6 md:px-8 md:py-8">{children}</div>
    </div>
  );
}
