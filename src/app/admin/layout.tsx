import Link from "next/link";
import { requireAdmin } from "@/lib/session";

const LINKS = [
  { href: "/admin", label: "نظرة عامة" },
  { href: "/admin/words", label: "الكلمات" },
  { href: "/admin/import", label: "استيراد" },
  { href: "/admin/students", label: "الطلاب" },
];

export default async function AdminLayout({ children }: { children: React.ReactNode }) {
  await requireAdmin();
  return (
    <div className="mx-auto min-h-dvh w-full max-w-3xl px-4 py-6">
      <header className="mb-6 space-y-3">
        <div className="flex items-center justify-between">
          <h1 className="text-2xl font-black">إدارة فاهم</h1>
          <Link href="/today" className="text-sm font-bold text-[var(--primary)]">
            للتطبيق
          </Link>
        </div>
        <nav aria-label="الإدارة" className="flex flex-wrap gap-2">
          {LINKS.map((link) => (
            <Link key={link.href} href={link.href} className="flex min-h-11 items-center rounded-full bg-[var(--primary-soft)] px-4 text-sm font-black text-[var(--primary)]">
              {link.label}
            </Link>
          ))}
        </nav>
      </header>
      {children}
    </div>
  );
}
