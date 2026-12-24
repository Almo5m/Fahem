import Link from "next/link";
import { Avatar } from "@/components/ui/avatar";
import { PageHeader } from "@/components/ui/page-header";
import { gradeLabel } from "@/features/curriculum/curriculum";
import { Settings } from "./settings";

interface MoreViewProps {
  name: string;
  grade: number | null;
  target: number;
  showBo: boolean;
  hasParentPhone: boolean;
  isAdmin: boolean;
  signOut: () => Promise<void>;
}

export function MoreView({ name, grade, target, showBo, hasParentPhone, isAdmin, signOut }: MoreViewProps) {
  return (
    <div className="space-y-5">
      <PageHeader title="المزيد" />
      <section className="card flex items-center gap-4 p-4 md:p-5">
        <Avatar name={name} size={56} />
        <div className="min-w-0 flex-1">
          <p className="truncate text-xl font-black">{name}</p>
          <p className="text-sm text-[var(--ink-soft)]">{gradeLabel(grade)}</p>
        </div>
        <form action={signOut}>
          <button type="submit" className="min-h-11 rounded-full bg-[var(--primary-soft)] px-5 text-sm font-black text-[var(--primary)]">
            تسجيل الخروج
          </button>
        </form>
      </section>

      <Settings grade={grade} name={name} target={target} showBo={showBo} hasParentPhone={hasParentPhone} />

      <nav aria-label="روابط" className="card flex flex-wrap divide-[var(--border)] md:divide-x md:divide-x-reverse">
        {isAdmin ? (
          <Link href="/admin" className="flex min-h-12 flex-1 items-center justify-center px-4 text-sm font-bold">
            لوحة الإدارة
          </Link>
        ) : null}
        <Link href="/privacy" className="flex min-h-12 flex-1 items-center justify-center px-4 text-sm font-bold">
          الخصوصية
        </Link>
        <Link href="/terms" className="flex min-h-12 flex-1 items-center justify-center px-4 text-sm font-bold">
          شروط الاستخدام
        </Link>
      </nav>
    </div>
  );
}
