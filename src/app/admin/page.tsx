import type { Metadata } from "next";
import { adminClient } from "@/lib/supabase/admin";

export const metadata: Metadata = { title: "الإدارة" };

async function count(table: string, filter?: [string, string]): Promise<number> {
  let query = adminClient().from(table).select("*", { count: "exact", head: true });
  if (filter) query = query.eq(filter[0], filter[1]);
  const { count: total } = await query;
  return total ?? 0;
}

export default async function AdminHome() {
  const [students, published, review, draft, parents] = await Promise.all([
    count("profiles", ["role", "student"]),
    count("words", ["status", "published"]),
    count("words", ["status", "review"]),
    count("words", ["status", "draft"]),
    count("parent_contacts"),
  ]);
  const cards = [
    { label: "طلاب", value: students },
    { label: "كلمات منشورة", value: published },
    { label: "في المراجعة", value: review },
    { label: "مسودات", value: draft },
    { label: "أرقام أولياء أمور", value: parents },
  ];
  return (
    <main>
      <dl className="grid grid-cols-2 gap-3 sm:grid-cols-3">
        {cards.map((card) => (
          <div key={card.label} className="card p-4">
            <dt className="text-sm font-bold text-[var(--ink-soft)]">{card.label}</dt>
            <dd className="text-3xl font-black">{card.value}</dd>
          </div>
        ))}
      </dl>
    </main>
  );
}
