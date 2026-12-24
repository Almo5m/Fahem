"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

const LINKS = [
  { href: "/admin", label: "نظرة عامة", exact: true },
  { href: "/admin/words", label: "الكلمات" },
  { href: "/admin/import", label: "استيراد" },
  { href: "/admin/students", label: "الطلاب" },
] as const;

export function AdminNav() {
  const pathname = usePathname();
  return (
    <nav aria-label="الإدارة" className="-mx-1 flex flex-1 items-center gap-1 overflow-x-auto px-1">
      {LINKS.map((link) => {
        const active = "exact" in link ? pathname === link.href : pathname.startsWith(link.href);
        return (
          <Link
            key={link.href}
            href={link.href}
            aria-current={active ? "page" : undefined}
            className={`flex min-h-11 shrink-0 items-center rounded-full px-4 text-sm font-black transition ${active ? "bg-[var(--primary)] text-[var(--primary-ink)]" : "text-[var(--ink-soft)] hover:bg-[var(--primary-soft)]"}`}
          >
            {link.label}
          </Link>
        );
      })}
      <Link href="/today" className="ms-auto flex min-h-11 shrink-0 items-center px-3 text-sm font-bold text-[var(--primary)]">
        للتطبيق
      </Link>
    </nav>
  );
}
