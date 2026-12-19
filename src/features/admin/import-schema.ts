import { z } from "zod";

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

export const importSchema = z.object({
  unit_id: z.string().trim().regex(/^[a-z0-9-]{2,30}$/, "رقم الوحدة حروف إنجليزي صغيرة وأرقام وشرطة بس"),
  unit: z
    .object({
      level: z.enum(["A1", "A2", "B1"]),
      title_ar: z.string().trim().min(1).max(80),
      title_en: z.string().trim().min(1).max(80),
      sort: z.number().int().min(0).max(10_000).default(0),
    })
    .optional(),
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
  return { ok: true, errors: [], value: result.data };
}
