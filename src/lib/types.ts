export interface Profile {
  id: string;
  display_name: string;
  role: "student" | "admin";
  weekly_target: number;
  rank_key: string | null;
  onboarded: boolean;
  hidden_from_ranking: boolean;
  show_bo: boolean;
  created_at: string;
}

export interface Word {
  id: string;
  unit_id: string;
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
  level: "A1" | "A2" | "B1";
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
