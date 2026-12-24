"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Avatar } from "@/components/ui/avatar";
import { BookIcon, ChartIcon, HomeIcon, MoreIcon, TrophyIcon } from "@/components/ui/icons";

const TABS = [
  { href: "/today", label: "اليوم", Icon: HomeIcon },
  { href: "/curriculum", label: "المنهج", Icon: BookIcon },
  { href: "/progress", label: "التقدم", Icon: ChartIcon },
  { href: "/ranking", label: "الترتيب", Icon: TrophyIcon },
  { href: "/more", label: "المزيد", Icon: MoreIcon },
] as const;

export interface NavUser {
  name: string;
  grade: string;
  isAdmin: boolean;
}

function useActive() {
  const pathname = usePathname();
  return (href: string) => pathname === href || pathname.startsWith(`${href}/`);
}

export function BrandMark({ size = 36 }: { size?: number }) {
  return (
    <span className="grid shrink-0 place-items-center rounded-xl bg-[var(--primary)] font-black text-[var(--primary-ink)]" style={{ width: size, height: size, fontSize: size * 0.55 }} aria-hidden="true">
      ف
    </span>
  );
}

/** Desktop and tablet: a side panel at the start edge. */
function SideNav({ user }: { user: NavUser }) {
  const isActive = useActive();
  return (
    <aside className="sticky top-0 hidden h-dvh w-64 shrink-0 flex-col gap-6 border-e border-[var(--border)] bg-[var(--surface)] p-4 md:flex">
      <Link href="/today" className="flex min-h-11 items-center gap-3 px-2">
        <BrandMark />
        <span className="text-2xl font-black tracking-tight text-[var(--primary)]">فاهم</span>
      </Link>
      <nav aria-label="التنقل الرئيسي">
        <ul className="space-y-1">
          {TABS.map(({ href, label, Icon }) => {
            const active = isActive(href);
            return (
              <li key={href}>
                <Link
                  href={href}
                  aria-current={active ? "page" : undefined}
                  className={`flex min-h-12 items-center gap-3 rounded-xl px-3 text-[0.95rem] font-bold transition ${
                    active ? "bg-[var(--primary)] text-[var(--primary-ink)]" : "text-[var(--ink-soft)] hover:bg-[var(--primary-soft)] hover:text-[var(--primary)]"
                  }`}
                >
                  <Icon size={22} />
                  {label}
                </Link>
              </li>
            );
          })}
          {user.isAdmin ? (
            <li>
              <Link href="/admin" className="flex min-h-12 items-center gap-3 rounded-xl px-3 text-[0.95rem] font-bold text-[var(--ink-soft)] hover:bg-[var(--primary-soft)] hover:text-[var(--primary)]">
                <span className="grid size-[22px] place-items-center text-xs font-black">⚙</span>
                لوحة الإدارة
              </Link>
            </li>
          ) : null}
        </ul>
      </nav>
      <Link href="/more" className="mt-auto flex items-center gap-3 rounded-xl bg-[var(--surface-sunken)] p-3">
        <Avatar name={user.name} />
        <span className="min-w-0">
          <span className="block truncate text-sm font-black">{user.name}</span>
          <span className="block truncate text-xs text-[var(--ink-soft)]">{user.grade}</span>
        </span>
      </Link>
    </aside>
  );
}

/** Phones: a bar at the bottom, kept above the home indicator. */
function BottomNav() {
  const isActive = useActive();
  return (
    <nav aria-label="التنقل الرئيسي" className="fixed inset-x-0 bottom-0 z-20 border-t border-[var(--border)] bg-[var(--surface)]/95 pb-[env(safe-area-inset-bottom)] backdrop-blur-xl md:hidden">
      <ul className="mx-auto flex max-w-xl items-stretch justify-around px-2 py-1.5">
        {TABS.map(({ href, label, Icon }) => {
          const active = isActive(href);
          return (
            <li key={href} className="flex-1">
              <Link
                href={href}
                aria-current={active ? "page" : undefined}
                className={`mx-auto flex min-h-14 w-full max-w-20 flex-col items-center justify-center gap-0.5 rounded-2xl text-[0.7rem] font-bold transition ${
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

export function AppNav({ user }: { user: NavUser }) {
  return (
    <>
      <SideNav user={user} />
      <BottomNav />
    </>
  );
}
