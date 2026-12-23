export interface Profile {
  id: string;
  display_name: string;
  role: "student" | "admin";
  weekly_target: number;
  rank_key: string | null;
  grade: 1 | 2 | 3 | null;
  current_unit: string | null;
  onboarded: boolean;
  hidden_from_ranking: boolean;
  show_bo: boolean;
  created_at: string;
}

export interface Word {
  id: string;
  unit_id: string;
  lesson_id: string | null;
  sort: number;
  term: string;
  pos: string;
  meaning_ar: string;
  example_en: string | null;
  example_ar: string | null;
  situation_en: string | null;
  situation_ar: string | null;
  memory_hook: string | null;
  synonyms: string[];
  extra_examples: { en: string; ar: string }[];
  status: "draft" | "review" | "published";
}

export interface Unit {
  id: string;
  track: "curriculum" | "remedial";
  grade: 1 | 2 | 3 | null;
  term: 1 | 2 | null;
  level: "A1" | "A2" | "B1" | null;
  title_ar: string;
  title_en: string;
  sort: number;
}

export interface Lesson {
  id: string;
  unit_id: string;
  title_ar: string;
  title_en: string;
  sort: number;
}

export interface UserWordRow {
  user_id: string;
  word_id: string;
  box: number;
  streak: number;
  due_at: string;
  correct_count: number;
  wrong_count: number;
  mastered: boolean;
  learned_on: string;
  last_reviewed_at: string | null;
}
