import { BrandMark } from "@/components/app-nav";
import { CheckIcon } from "@/components/ui/icons";

const POINTS = ["كل كلمة ليها موقف تفتكره", "مراجعة في مواعيدها قبل ما تنساها", "منهج صفك وحدة وحدة"];

/** Sign-in screens: a brand panel next to the form on wide screens, the form alone on phones. */
export function AuthLayout({ title, subtitle, children }: { title: string; subtitle?: string; children: React.ReactNode }) {
  return (
    <div className="min-h-dvh lg:grid lg:grid-cols-[minmax(0,1fr)_minmax(0,1.1fr)]">
      <aside className="hidden flex-col justify-between bg-[var(--primary)] p-12 text-[var(--primary-ink)] lg:flex">
        <div className="flex items-center gap-3">
          <span className="grid size-11 place-items-center rounded-xl bg-[var(--primary-ink)] text-2xl font-black text-[var(--primary)]">ف</span>
          <span className="text-3xl font-black">فاهم</span>
        </div>
        <div className="space-y-8">
          <p className="max-w-[18ch] text-5xl font-black leading-[1.25]">الكلمة اللي ليها موقف، عمرها ما بتتنسي.</p>
          <ul className="space-y-3">
            {POINTS.map((point) => (
              <li key={point} className="flex items-center gap-3 text-lg font-bold">
                <span className="grid size-7 place-items-center rounded-full bg-white/15">
                  <CheckIcon size={16} />
                </span>
                {point}
              </li>
            ))}
          </ul>
        </div>
        <p className="text-sm opacity-70">AL-MO</p>
      </aside>

      <main className="mx-auto grid min-h-dvh w-full max-w-md content-center gap-6 px-4 py-10 lg:max-w-lg lg:px-10">
        <div className="flex items-center gap-3 lg:hidden">
          <BrandMark size={44} />
          <span className="text-3xl font-black text-[var(--primary)]">فاهم</span>
        </div>
        <header className="space-y-1">
          <h1 className="text-2xl font-black md:text-3xl">{title}</h1>
          {subtitle ? <p className="text-[var(--ink-soft)]">{subtitle}</p> : null}
        </header>
        {children}
      </main>
    </div>
  );
}
