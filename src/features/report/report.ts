export interface WeeklyStats {
  name: string;
  weekStart: string;
  newWords: number;
  weeklyTarget: number;
  studyDays: number;
  accuracy: number | null;
  points: number;
  mastered: number;
  rankLabel: string | null;
}

const STUDY_DAYS_IN_WEEK = 6;

function verdict(stats: WeeklyStats): string {
  const ratio = stats.weeklyTarget > 0 ? stats.newWords / stats.weeklyTarget : 0;
  if (stats.studyDays === 0) return "ماذاكرش الأسبوع ده، ياريت نشجعه يرجع للمذاكرة.";
  if (ratio >= 1) return "حقق هدفه الأسبوعي كامل. ما شاء الله.";
  if (ratio >= 0.6) return "ماشي كويس، وقريب من هدفه.";
  return "محتاج شوية التزام عشان يوصل لهدفه.";
}

/** Plain text the admin copies into WhatsApp. Contains only the student's study numbers. */
export function buildWeeklyReport(stats: WeeklyStats): string {
  const lines = [
    `تقرير فاهم الأسبوعي — ${stats.name}`,
    `الأسبوع اللي بدأ ${stats.weekStart}`,
    "",
    `كلمات جديدة: ${stats.newWords} من ${stats.weeklyTarget}`,
    `أيام المذاكرة: ${stats.studyDays} من ${STUDY_DAYS_IN_WEEK}`,
    `كلمات اتقنها: ${stats.mastered}`,
    `دقة الإجابات: ${stats.accuracy === null ? "مفيش إجابات" : `${stats.accuracy}%`}`,
    `النقاط: ${stats.points}`,
  ];
  if (stats.rankLabel) lines.push(`المستوى: ${stats.rankLabel}`);
  lines.push("", verdict(stats));
  return lines.join("\n");
}
