export type Book = "tumor" | "devita";
export type Mode = "exam" | "practice";
export type Filter = "all" | "new" | "missed" | "bookmarked";

export interface RawQ {
  id: string;
  book: Book;
  ch: number;
  ct: string;
  q: string;
  c: string;
  o: [string, string][];
  a: string[];
  e: string;
}

export interface Question {
  id: string;
  book: Book;
  chapter: number;
  chapterKey: string; // e.g. "tumor:3"
  chapterTitle: string;
  stem: string;
  context: string;
  options: { key: string; text: string }[];
  answer: string[];
  multi: boolean;
  explanation: string;
  order: number;
}

export interface QuizConfig {
  sources: Book[];
  chapters: string[]; // chapter keys; empty = every chapter of the chosen sources
  filter: Filter;
  count: number; // 0 = all
  mode: Mode;
  timed: boolean;
  shuffle: boolean;
}

export interface Session {
  id: string;
  config: QuizConfig;
  ids: string[];
  answers: Record<string, string[]>;
  checked: Record<string, boolean>;
  flags: Record<string, boolean>;
  index: number;
  startedAt: number;
  endedAt?: number;
  limitSec?: number;
}

export interface QStat {
  c: number;
  w: number;
  last: "c" | "w";
}

export interface HistoryItem {
  id: string;
  date: number;
  mode: Mode;
  total: number;
  correct: number;
  seconds: number;
  label: string;
}

export const BOOKS: Record<
  Book,
  { name: string; short: string; sub: string; accent: string; ring: string; chip: string }
> = {
  tumor: {
    name: "Tumor Board Review",
    short: "Tumor Board",
    sub: "Evidence-Based Case Reviews and Questions · 3rd ed.",
    accent: "from-violet-500 to-fuchsia-500",
    ring: "ring-violet-400/50",
    chip: "bg-violet-500/15 text-violet-300 border-violet-400/30",
  },
  devita: {
    name: "DeVita, Hellman & Rosenberg’s Cancer: PPO Review",
    short: "DeVita Review",
    sub: "Principles & Practice of Oncology Review · South Asian ed.",
    accent: "from-teal-400 to-cyan-500",
    ring: "ring-teal-400/50",
    chip: "bg-teal-500/15 text-teal-300 border-teal-400/30",
  },
};
