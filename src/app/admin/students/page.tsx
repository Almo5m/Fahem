import type { Metadata } from "next";
import { GRADES } from "@/features/curriculum/curriculum";
import { buildWeeklyReport } from "@/features/report/report";
import { cairoDate, weekStart } from "@/features/plan/weekly-plan";
import { rankByKey } from "@/features/placement/ranks";
import { fetchAll } from "@/features/study/data";
import { adminClient } from "@/lib/supabase/admin";
import { StudentRow } from "./student-row";

export const metadata: Metadata = { title: "الطلاب" };

interface Profile {
  id: string;
  display_name: string;
  grade: number | null;
  weekly_target: number;
  rank_key: string | null;
  hidden_from_ranking: boolean;
}

export default async function AdminStudents() {
  const db = adminClient();
  const start = weekStart(cairoDate(new Date()));
  const [students, learned, days, attempts, points, mastered, phones] = await Promise.all([
    fetchAll<Profile>((from, to) => db.from("profiles").select("id, display_name, grade, weekly_target, rank_key, hidden_from_ranking").eq("role", "student").eq("onboarded", true).order("created_at").range(from, to)),
    fetchAll<{ user_id: string }>((from, to) => db.from("user_words").select("user_id").gte("learned_on", start).order("word_id").range(from, to)),
    fetchAll<{ user_id: string }>((from, to) => db.from("study_days").select("user_id").gte("day", start).or("new_words.gt.0,reviews.gt.0").order("day").range(from, to)),
    fetchAll<{ user_id: string; correct: boolean }>((from, to) => db.from("attempts").select("user_id, correct").gte("day", start).order("id").range(from, to)),
    fetchAll<{ user_id: string; points: number }>((from, to) => db.from("point_events").select("user_id, points").gte("day", start).order("id").range(from, to)),
    fetchAll<{ user_id: string }>((from, to) => db.from("user_words").select("user_id").eq("mastered", true).order("word_id").range(from, to)),
    fetchAll<{ user_id: string; phone: string }>((from, to) => db.from("parent_contacts").select("user_id, phone").order("user_id").range(from, to)),
  ]);

  const tally = (rows: { user_id: string }[]) => {
    const map = new Map<string, number>();
    for (const row of rows) map.set(row.user_id, (map.get(row.user_id) ?? 0) + 1);
    return map;
  };
  const newWords = tally(learned);
  const studyDays = tally(days);
  const masteredBy = tally(mastered);
  const attemptTotal = tally(attempts);
  const attemptCorrect = tally(attempts.filter((row) => row.correct));
  const pointsBy = new Map<string, number>();
  for (const row of points) pointsBy.set(row.user_id, (pointsBy.get(row.user_id) ?? 0) + row.points);
  const phoneBy = new Map(phones.map((row) => [row.user_id, row.phone]));

  return (
    <main className="space-y-3">
      <p className="text-sm text-[var(--ink-soft)]">{students.length} طالب. الأرقام من بداية الأسبوع ({start}).</p>
      <ul className="space-y-3">
        {students.map((student) => {
          const total = attemptTotal.get(student.id) ?? 0;
          const report = buildWeeklyReport({
            name: student.display_name,
            weekStart: start,
            newWords: newWords.get(student.id) ?? 0,
            weeklyTarget: student.weekly_target,
            studyDays: studyDays.get(student.id) ?? 0,
            accuracy: total === 0 ? null : Math.round(((attemptCorrect.get(student.id) ?? 0) / total) * 100),
            points: pointsBy.get(student.id) ?? 0,
            mastered: masteredBy.get(student.id) ?? 0,
            rankLabel: rankByKey(student.rank_key)?.label ?? null,
          });
          return <StudentRow key={student.id} id={student.id} name={student.display_name} grade={GRADES.find((item) => item.value === student.grade)?.short ?? ""} phone={phoneBy.get(student.id) ?? null} hidden={student.hidden_from_ranking} report={report} />;
        })}
      </ul>
    </main>
  );
}
