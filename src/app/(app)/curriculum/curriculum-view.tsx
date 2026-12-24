import { BookIcon } from "@/components/ui/icons";
import { EmptyState } from "@/components/ui/empty-state";
import { PageHeader } from "@/components/ui/page-header";
import { Ring } from "@/components/ui/ring";
import { TERM_LABEL, type Term } from "@/features/curriculum/curriculum";
import { UnitCard, type UnitCardProps } from "./unit-card";

export type UnitRow = Omit<UnitCardProps, "number"> & { term: Term };

export function CurriculumView({ grade, units, readOnly = false }: { grade: string; units: UnitRow[]; readOnly?: boolean }) {
  const total = units.reduce((sum, unit) => sum + unit.total, 0);
  const done = units.reduce((sum, unit) => sum + unit.done, 0);
  const finished = units.filter((unit) => unit.total > 0 && unit.done >= unit.total).length;

  return (
    <div>
      <PageHeader title="المنهج" subtitle={grade} />

      {units.length === 0 ? (
        <EmptyState icon={<BookIcon size={28} />} title="الكلمات لسه بتتجهز" text="كلمات المنهج لصفك هتظهر هنا أول ما تتنشر." />
      ) : (
        <>
          <section className="card mb-6 flex items-center gap-5 p-4 md:p-5" aria-label="ملخص المنهج">
            <Ring value={done} max={total} size={84} label="تقدمك في المنهج">
              <span className="text-lg font-black">{total > 0 ? Math.round((done / total) * 100) : 0}%</span>
            </Ring>
            <dl className="grid flex-1 grid-cols-3 gap-2 text-center md:text-start">
              <div>
                <dt className="eyebrow">كلمات اتعلمتها</dt>
                <dd className="text-xl font-black md:text-2xl">
                  {done}
                  <span className="text-sm font-bold text-[var(--ink-soft)]"> / {total}</span>
                </dd>
              </div>
              <div>
                <dt className="eyebrow">وحدات خلصتها</dt>
                <dd className="text-xl font-black md:text-2xl">
                  {finished}
                  <span className="text-sm font-bold text-[var(--ink-soft)]"> / {units.length}</span>
                </dd>
              </div>
              <div>
                <dt className="eyebrow">باقي</dt>
                <dd className="text-xl font-black md:text-2xl">{total - done}</dd>
              </div>
            </dl>
          </section>

          {([1, 2] as Term[]).map((term) => {
            const inTerm = units.filter((unit) => unit.term === term);
            if (inTerm.length === 0) return null;
            return (
              <section key={term} className="mb-8" aria-labelledby={`term-${term}`}>
                <h2 id={`term-${term}`} className="mb-3 flex items-center gap-3 text-lg font-black text-[var(--primary)]">
                  {TERM_LABEL[term]}
                  <span className="h-px flex-1 bg-[var(--border)]" />
                </h2>
                <ul className="grid gap-3 md:grid-cols-2">
                  {inTerm.map((unit, index) => (
                    <li key={unit.id}>
                      <UnitCard {...unit} number={index + 1} readOnly={readOnly} />
                    </li>
                  ))}
                </ul>
              </section>
            );
          })}
        </>
      )}
    </div>
  );
}
