import { z } from "zod";

const ID = /^[a-z0-9-]{2,40}$/;
const ID_MESSAGE = "الرقم التعريفي حروف إنجليزي صغيرة وأرقام وشرطة بس";

const optionalText = z
  .string()
  .trim()
  .max(300)
  .nullish()
  .transform((value) => (value ? value : null));

export const wordSchema = z.object({
  term: z.string().trim().min(1).max(80),
  pos: z.string().trim().min(1).max(30).default("noun"),
  meaning_ar: z.string().trim().min(1).max(200),
  example_en: optionalText,
  example_ar: optionalText,
  situation_en: optionalText,
  situation_ar: optionalText,
  lesson: z.string().trim().regex(ID, ID_MESSAGE).nullish().transform((value) => value || null),
  memory_hook: optionalText,
  synonyms: z
    .array(z.string().trim().min(1).max(40))
    .max(6)
    .nullish()
    .transform((value) => value ?? []),
  extra_examples: z
    .array(z.object({ en: z.string().trim().min(1).max(200), ar: z.string().trim().min(1).max(200) }))
    .max(4)
    .nullish()
    .transform((value) => value ?? []),
});

const lessonSchema = z.object({
  id: z.string().trim().regex(ID, ID_MESSAGE),
  title_ar: z.string().trim().min(1).max(80),
  title_en: z.string().trim().max(80).default(""),
  sort: z.number().int().min(0).max(1000).optional(),
});

const unitSchema = z
  .object({
    grade: z.union([z.literal(1), z.literal(2), z.literal(3)]).optional(),
    term: z.union([z.literal(1), z.literal(2)]).optional(),
    level: z.enum(["A1", "A2", "B1"]).optional(),
    title_ar: z.string().trim().min(1).max(80),
    title_en: z.string().trim().min(1).max(80),
    sort: z.number().int().min(0).max(10_000).default(0),
    lessons: z.array(lessonSchema).max(40, "الحد الأقصى 40 درس في الوحدة").optional(),
  })
  .refine((unit) => (unit.grade !== undefined && unit.term !== undefined && unit.level === undefined) || (unit.level !== undefined && unit.grade === undefined && unit.term === undefined), {
    message: "الوحدة إما فيها grade وterm (منهج) أو level بس (مسار تقويمي)، مش الاتنين",
  });

export const importSchema = z.object({
  unit_id: z.string().trim().regex(/^[a-z0-9-]{2,30}$/, "رقم الوحدة حروف إنجليزي صغيرة وأرقام وشرطة بس"),
  unit: unitSchema.optional(),
  words: z.array(wordSchema).min(1, "لازم كلمة واحدة على الأقل").max(300, "الحد الأقصى 300 كلمة في المرة"),
});

export type ImportInput = z.infer<typeof importSchema>;

export interface ImportCheck {
  ok: boolean;
  errors: string[];
  value?: ImportInput;
}

/** Validates pasted JSON and reports every problem in plain Arabic, with the word number. */
export function checkImport(raw: string): ImportCheck {
  let parsed: unknown;
  try {
    parsed = JSON.parse(raw);
  } catch {
    return { ok: false, errors: ["الـ JSON مش مظبوط. اتأكد من الأقواس والفواصل."] };
  }
  const result = importSchema.safeParse(parsed);
  if (!result.success) {
    const errors = result.error.issues.slice(0, 15).map((issue) => {
      const [first, index, field] = issue.path;
      if (first === "words" && typeof index === "number") return `الكلمة رقم ${index + 1}${field ? `، الحقل ${String(field)}` : ""}: ${issue.message}`;
      return `${issue.path.join(".") || "الملف"}: ${issue.message}`;
    });
    return { ok: false, errors };
  }
  const seen = new Set<string>();
  const duplicates: string[] = [];
  for (const word of result.data.words) {
    const key = word.term.toLowerCase();
    if (seen.has(key)) duplicates.push(word.term);
    seen.add(key);
  }
  if (duplicates.length > 0) return { ok: false, errors: [`كلمات مكررة في الملف: ${duplicates.slice(0, 10).join("، ")}`] };
  const lessonIds = (result.data.unit?.lessons ?? []).map((lesson) => lesson.id);
  if (new Set(lessonIds).size !== lessonIds.length) return { ok: false, errors: ["في دروس مكررة في الملف."] };
  if (lessonIds.length > 0) {
    const missing = result.data.words.map((word) => word.lesson).filter((lesson): lesson is string => Boolean(lesson) && !lessonIds.includes(lesson as string));
    if (missing.length > 0) return { ok: false, errors: [`كلمات بتشاور على درس مش موجود في الملف: ${[...new Set(missing)].slice(0, 5).join("، ")}`] };
  }
  return { ok: true, errors: [], value: result.data };
}
