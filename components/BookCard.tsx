"use client";
import { motion } from "framer-motion";
import { BookOpen, Check } from "lucide-react";
import { BOOKS, type Book } from "@/lib/types";
import { cn, pct } from "@/lib/utils";

export default function BookCard({
  book,
  selected,
  onToggle,
  total,
  chapters,
  mastered,
  attempted,
}: {
  book: Book;
  selected: boolean;
  onToggle: () => void;
  total: number;
  chapters: number;
  mastered: number;
  attempted: number;
}) {
  const b = BOOKS[book];
  return (
    <motion.button
      type="button"
      onClick={onToggle}
      whileHover={{ y: -3 }}
      whileTap={{ scale: 0.985 }}
      transition={{ type: "spring", stiffness: 400, damping: 28 }}
      aria-pressed={selected}
      className={cn(
        "glass group relative overflow-hidden p-5 text-left transition-shadow",
        selected ? `ring-2 ${b.ring} shadow-glow` : "opacity-80 hover:opacity-100"
      )}
    >
      <div className={cn("absolute -right-10 -top-10 h-36 w-36 rounded-full bg-gradient-to-br opacity-30 blur-2xl transition-opacity group-hover:opacity-50", b.accent)} />
      <div className="relative flex items-start justify-between gap-3">
        <div className={cn("grid h-11 w-11 place-items-center rounded-2xl bg-gradient-to-br text-white shadow-lg", b.accent)}>
          <BookOpen size={20} />
        </div>
        <motion.span
          animate={{ scale: selected ? 1 : 0.6, opacity: selected ? 1 : 0 }}
          className="grid h-7 w-7 place-items-center rounded-full bg-gradient-to-br from-violet-500 to-fuchsia-600 text-white"
        >
          <Check size={15} strokeWidth={3} />
        </motion.span>
      </div>
      <h3 className="relative mt-4 font-display text-xl font-semibold leading-snug">{b.name}</h3>
      <p className="relative mt-1 text-xs text-muted">{b.sub}</p>
      <div className="relative mt-5 grid grid-cols-3 gap-2 text-center">
        {[
          { v: total.toLocaleString(), l: "questions" },
          { v: chapters, l: "chapters" },
          { v: `${pct(mastered, total)}%`, l: "mastered" },
        ].map((s) => (
          <div key={s.l} className="rounded-xl bg-line/5 px-2 py-2">
            <div className="text-lg font-bold tabular-nums">{s.v}</div>
            <div className="text-[10px] uppercase tracking-wider text-muted">{s.l}</div>
          </div>
        ))}
      </div>
      <div className="relative mt-4 h-1.5 overflow-hidden rounded-full bg-line/10">
        <motion.div
          className={cn("h-full rounded-full bg-gradient-to-r", b.accent)}
          initial={{ width: 0 }}
          animate={{ width: `${pct(attempted, total)}%` }}
          transition={{ duration: 0.9, ease: "easeOut" }}
        />
      </div>
      <div className="relative mt-1.5 text-[11px] text-muted">{attempted} attempted</div>
    </motion.button>
  );
}
