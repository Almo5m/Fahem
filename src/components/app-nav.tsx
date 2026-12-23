"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { BookIcon, ChartIcon, HomeIcon, MoreIcon, TrophyIcon } from "@/components/ui/icons";

const TABS = [
  { href: "/today", label: "اليوم", Icon: HomeIcon },
  { href: "/curriculum", label: "المنهج", Icon: BookIcon },
  { href: "/progress", label: "التقدم", Icon: ChartIcon },
  { href: "/ranking", label: "التصنيف", Icon: TrophyIcon },
  { href: "/more", label: "المزيد", Icon: MoreIcon },
] as const;

export function AppNav() {
  const pathname = usePathname();
  return (
    <nav
      aria-label="التنقل الرئيسي"
      className="fixed inset-x-0 bottom-0 z-20 border-t border-[var(--border)] bg-[var(--surface-strong)]/90 pb-[env(safe-area-inset-bottom)] backdrop-blur-xl"
    >
      <ul className="mx-auto flex max-w-lg items-stretch justify-around px-2 py-1.5">
        {TABS.map(({ href, label, Icon }) => {
          const active = pathname === href || pathname.startsWith(`${href}/`);
          return (
            <li key={href} className="flex-1">
              <Link
                href={href}
                aria-current={active ? "page" : undefined}
                className={`mx-auto flex min-h-14 w-full max-w-20 flex-col items-center justify-center gap-0.5 rounded-2xl text-xs font-bold transition ${
                  active ? "bg-[var(--primary-soft)] text-[var(--primary)]" : "text-[var(--ink-soft)]"
                }`}
              >
                <Icon size={22} />
                {label}
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
