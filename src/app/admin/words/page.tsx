import Link from "next/link";
import type { Metadata } from "next";
import { fetchAll } from "@/features/study/data";
import { GRADES } from "@/features/curriculum/curriculum";
import { adminClient } from "@/lib/supabase/admin";
import { BulkActions, UnitActions, WordRow } from "./controls";

export const metadata: Metadata = { title: "الكلمات" };

type Status = "draft" | "review" | "published";

function gradeShort(grade: number | null): string {
  return GRADES.find((item) => item.value === grade)?.short ?? "";
}

export default async function AdminWords({ searchParams }: { searchParams: Promise<{ unit?: string }> }) {
  const { unit: selected } = await searchParams;
  const db = adminClient();
  const units = await fetchAll<{ id: string; track: string; grade: number | null; term: number | null; level: string | null; title_ar: string; sort: number }>((from, to) => db.from("units").select("id, track, grade, term, level, title_ar, sort").order("track").order("grade").order("term").order("sort").order("id").range(from, to));
  const statuses = await fetchAll<{ unit_id: string; status: Status }>((from, to) => db.from("words").select("unit_id, status").order("id").range(from, to));

  const counts = new Map<string, Record<Status, number>>();
  for (const row of statuses) {
    const entry = counts.get(row.unit_id) ?? { draft: 0, review: 0, published: 0 };
    entry[row.status] += 1;
    counts.set(row.unit_id, entry);
  }

  const words = selected
    ? ((await db.from("words").select("*").eq("unit_id", selected).order("term")).data ?? [])
    : [];

  return (
    <main className="space-y-5">
      <BulkActions />
      <ul className="space-y-2">
        {units.map((unit) => {
          const entry = counts.get(unit.id) ?? { draft: 0, review: 0, published: 0 };
          return (
            <li key={unit.id} className={`card space-y-2 p-3 ${selected === unit.id ? "border-2 border-[var(--primary)]" : ""}`}>
              <div className="flex items-center justify-between gap-3">
                <Link href={selected === unit.id ? "/admin/words" : `/admin/words?unit=${unit.id}`} className="min-h-11 flex-1 py-2 font-black">
                  {unit.track === "curriculum" ? `${gradeShort(unit.grade)} · ترم ${unit.term}` : `مسار تقويمي ${unit.level}`} · {unit.title_ar}
                </Link>
                <p className="text-xs font-bold text-[var(--ink-soft)]">
                  {entry.published} منشورة · {entry.review} مراجعة · {entry.draft} مسودة
                </p>
              </div>
              <UnitActions unitId={unit.id} wordCount={entry.draft + entry.review + entry.published} review={entry.review} draft={entry.draft} published={entry.published} />
              {selected === unit.id ? (
                <ul className="divide-y divide-[var(--border)] pt-2">
                  {words.map((word) => (
                    <WordRow key={word.id} word={word} />
                  ))}
                </ul>
              ) : null}
            </li>
          );
        })}
      </ul>
    </main>
  );
}
