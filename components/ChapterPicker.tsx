"use client";
import { AnimatePresence, motion } from "framer-motion";
import { BOOKS, type Book, type Question } from "@/lib/types";
import { cn } from "@/lib/utils";

export interface ChapterInfo {
  key: string;
  book: Book;
  chapter: number;
  title: string;
  count: number;
}

export function buildChapters(questions: Question[]): ChapterInfo[] {
  const m = new Map<string, ChapterInfo>();
  for (const q of questions) {
    const cur = m.get(q.chapterKey);
    if (cur) cur.count++;
    else m.set(q.chapterKey, { key: q.chapterKey, book: q.book, chapter: q.chapter, title: q.chapterTitle, count: 1 });
  }
  return [...m.values()].sort((a, b) => a.book.localeCompare(b.book) || a.chapter - b.chapter);
}

export default function ChapterPicker({
  chapters,
  sources,
  selected,
  onChange,
}: {
  chapters: ChapterInfo[];
  sources: Book[];
  selected: string[];
  onChange: (keys: string[]) => void;
}) {
  const sel = new Set(selected);
  const toggle = (k: string) => {
    const n = new Set(sel);
    n.has(k) ? n.delete(k) : n.add(k);
    onChange([...n]);
  };
  const order: Book[] = ["tumor", "devita"];
  return (
    <div className="space-y-5">
      <AnimatePresence initial={false}>
        {order
          .filter((b) => sources.includes(b))
          .map((b) => {
            const list = chapters.filter((c) => c.book === b);
            const keys = list.map((c) => c.key);
            return (
              <motion.div
                key={b}
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: "auto" }}
                exit={{ opacity: 0, height: 0 }}
                transition={{ duration: 0.3 }}
                className="overflow-hidden"
              >
                <div className="mb-2 flex items-center justify-between">
                  <span className={cn("chip", BOOKS[b].chip)}>{BOOKS[b].short}</span>
                  <div className="flex gap-3 text-xs font-semibold text-muted">
                    <button
                      className="transition hover:text-ink"
                      onClick={() => onChange([...new Set([...selected, ...keys])])}
                    >
                      All
                    </button>
                    <button
                      className="transition hover:text-ink"
                      onClick={() => onChange(selected.filter((k) => !keys.includes(k)))}
                    >
                      None
                    </button>
                  </div>
                </div>
                <div className="grid grid-cols-1 gap-1.5 sm:grid-cols-2">
                  {list.map((c) => {
                    const on = sel.has(c.key);
                    return (
                      <motion.button
                        key={c.key}
                        whileTap={{ scale: 0.97 }}
                        onClick={() => toggle(c.key)}
                        className={cn(
                          "flex items-center gap-3 rounded-xl border px-3 py-2 text-left text-sm transition-colors",
                          on
                            ? "border-violet-400/50 bg-violet-500/15"
                            : "border-line/10 bg-surface/40 hover:bg-surface/70"
                        )}
                      >
                        <span
                          className={cn(
                            "grid h-6 w-7 shrink-0 place-items-center rounded-lg text-[11px] font-bold tabular-nums",
                            on ? "bg-violet-500 text-white" : "bg-line/10 text-muted"
                          )}
                        >
                          {c.chapter}
                        </span>
                        <span className="min-w-0 flex-1 truncate">{c.title}</span>
                        <span className="text-xs tabular-nums text-muted">{c.count}</span>
                      </motion.button>
                    );
                  })}
                </div>
              </motion.div>
            );
          })}
      </AnimatePresence>
    </div>
  );
}
