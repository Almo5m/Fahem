import type { BoMood } from "./scene";

export type LineContext =
  | "greeting"
  | "ready"
  | "restDay"
  | "allDone"
  | "review"
  | "learn"
  | "correct"
  | "almost"
  | "wrong"
  | "mastered"
  | "streak"
  | "finished";

export interface BoLine {
  text: string;
  mood: BoMood;
}

/**
 * Bo's ready-made lines. Every line is short, in Egyptian Arabic, and says something useful or encouraging.
 * The free version of Bo speaks only from this list; the AI chat is a separate paid feature.
 */
export const LINES: Record<LineContext, BoLine[]> = {
  greeting: [
    { text: "أهلاً {name}! النهارده كلمتين حلوين مستنيينك.", mood: "happy" },
    { text: "منوّر يا {name}. نبدأ بمراجعة خفيفة؟", mood: "happy" },
    { text: "يلا يا {name}، شوية تركيز وهتحس بالفرق.", mood: "neutral" },
    { text: "حبيبي يا {name}، الكلمة اللي ليها موقف مبتتنسيش.", mood: "happy" },
  ],
  ready: [
    { text: "جلستك جاهزة. هاخدك خطوة خطوة.", mood: "happy" },
    { text: "ابدأ بالمراجعة، وبعدها الكلمات الجديدة.", mood: "neutral" },
    { text: "نص ساعة بس وتخلّص اللي عليك.", mood: "happy" },
  ],
  restDay: [
    { text: "النهارده يوم راحة. لو عايز، راجع شوية بس.", mood: "neutral" },
    { text: "الجمعة إجازة. المخ بيثبّت الكلمات وإنت مرتاح.", mood: "happy" },
  ],
  allDone: [
    { text: "خلّصت كل اللي عليك النهارده. شغل نضيف!", mood: "happy" },
    { text: "مفيش حاجة مستنياك دلوقتي. ارجع بكرة.", mood: "happy" },
  ],
  review: [
    { text: "فاكر الكلمة دي؟ ترجمها قبل ما تبص.", mood: "thinking" },
    { text: "مراجعة بسيطة. خد وقتك.", mood: "neutral" },
    { text: "حاول تفتكر الموقف اللي اتعلمت فيه الكلمة.", mood: "thinking" },
  ],
  learn: [
    { text: "اقرا الموقف الأول، وبعدين الكلمة هتتفهم لوحدها.", mood: "thinking" },
    { text: "تخيّل نفسك جوه الموقف ده.", mood: "neutral" },
    { text: "قول الجملة بصوت عالي مرة. بتثبّت أكتر.", mood: "happy" },
  ],
  correct: [
    { text: "تمام! كده فاهمها.", mood: "happy" },
    { text: "صح. كمّل.", mood: "happy" },
    { text: "برافو، إجابة مظبوطة.", mood: "happy" },
    { text: "ده المطلوب بالظبط.", mood: "happy" },
  ],
  almost: [
    { text: "قريب أوي! بس راجع الحروف.", mood: "thinking" },
    { text: "إجابتك اتقبلت، بس في حرف غلط صغير.", mood: "thinking" },
  ],
  wrong: [
    { text: "مش مشكلة. بص على الإجابة الصح وهنرجعلها.", mood: "sad" },
    { text: "الغلط هو اللي بيثبّت الكلمة. اقرا الموقف تاني.", mood: "sad" },
    { text: "قريب. هتيجي تاني في المراجعة.", mood: "thinking" },
  ],
  mastered: [
    { text: "كلمة جديدة بقت متقنة! ده إنجاز.", mood: "happy" },
    { text: "الكلمة دي بقت بتاعتك بجد.", mood: "happy" },
  ],
  streak: [
    { text: "{days} أيام ورا بعض. كمّل.", mood: "happy" },
    { text: "الاستمرار أهم من السرعة. شغل عالي!", mood: "happy" },
  ],
  finished: [
    { text: "جلسة حلوة! خد راحة وارجع بكرة.", mood: "happy" },
    { text: "خلّصنا. الكلمات دي هترجعلك في المراجعة في وقتها.", mood: "happy" },
    { text: "تعبت؟ ده طبيعي. المخ بيشتغل دلوقتي في الخلفية.", mood: "happy" },
  ],
};

export function firstName(fullName: string): string {
  return fullName.trim().split(/\s+/)[0] || "يا بطل";
}

/** The same seed always gives the same line, so server and browser render identical text. */
export function boLine(context: LineContext, seed: number, values: { name?: string; days?: number } = {}): BoLine {
  const options = LINES[context];
  const line = options[Math.abs(Math.trunc(seed)) % options.length];
  const text = line.text.replace("{name}", values.name ? firstName(values.name) : "يا بطل").replace("{days}", String(values.days ?? 0));
  return { ...line, text };
}
