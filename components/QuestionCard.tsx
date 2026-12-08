"use client";

import { motion } from "framer-motion";
import { Bookmark, BookmarkCheck, Check, Flag, Lightbulb, Stethoscope, X } from "lucide-react";
import { BOOKS, type Question } from "@/lib/types";
import { cn } from "@/lib/utils";

export default function QuestionCard({
  q,
  index,
  total,
  selected,
  revealed,
  onSelect,
  bookmarked,
  onBookmark,
  flagged,
  onFlag,
}: {
  q: Question;
  index: number;
  total: number;
  selected: string[];
  revealed: boolean;
  onSelect: (key: string) => void;
  bookmarked: boolean;
  onBookmark: () => void;
  flagged: boolean;
  onFlag: () => void;
}) {
  const correctSet = new Set(q.answer);
  const picked = new Set(selected);
  const wrongPick = revealed && selected.some((k) => !correctSet.has(k));
  const isRight = revealed && !wrongPick && q.answer.every((k) => picked.has(k));

  return (
    <div className="glass overflow-hidden">
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-line/10 px-5 py-3.5 sm:px-7">
        <div className="flex flex-wrap items-center gap-2">
          <span className={cn("chip", BOOKS[q.book].chip)}>{BOOKS[q.book].short}</span>
          <span className="max-w-[16rem] truncate text-xs text-muted sm:max-w-none">
            Ch. {q.chapter} · {q.chapterTitle}
          </span>
        </div>
        <div className="flex items-center gap-1.5">
          <IconBtn active={flagged} onClick={onFlag} label="Flag for review" tone="amber">
            <Flag size={16} />
          </IconBtn>
          <IconBtn active={bookmarked} onClick={onBookmark} label="Save question" tone="violet">
            {bookmarked ? <BookmarkCheck size={16} /> : <Bookmark size={16} />}
          </IconBtn>
        </div>
      </div>

      <div className="px-5 py-6 sm:px-8 sm:py-8">
        <div className="label mb-3">
          Question {index + 1} <span className="opacity-60">of {total}</span>
        </div>

        {q.context && (
          <motion.div
            initial={{ opacity: 0, y: 6 }}
            animate={{ opacity: 1, y: 0 }}
            className="mb-5 rounded-2xl border border-teal-400/25 bg-teal-500/10 p-4 text-[15px] leading-relaxed"
          >
            <div className="mb-1.5 flex items-center gap-2 text-[11px] font-bold uppercase tracking-[0.14em] text-teal-400">
              <Stethoscope size={13} /> Case
            </div>
            {q.context}
          </motion.div>
        )}

        <h2 className="font-display text-xl font-medium leading-[1.45] sm:text-[1.65rem] sm:leading-[1.4]">
          {q.stem}
        </h2>

        {q.multi && (
          <div className="mt-3 inline-flex items-center gap-1.5 rounded-full bg-amber-400/15 px-3 py-1 text-xs font-semibold text-amber-400">
            Select {q.answer.length} answers
          </div>
        )}

        <div className="mt-6 space-y-2.5" role={q.multi ? "group" : "radiogroup"}>
          {q.options.map((o, i) => {
            const isSel = picked.has(o.key);
            const isCorrect = correctSet.has(o.key);
            let state: "idle" | "selected" | "correct" | "wrong" | "missed" | "dim" = "idle";
            if (revealed) {
              if (isCorrect && isSel) state = "correct";
              else if (isCorrect) state = "missed";
              else if (isSel) state = "wrong";
              else state = "dim";
            } else if (isSel) state = "selected";
            return (
              <OptionButton
                key={o.key}
                k={o.key}
                text={o.text}
                state={state}
                multi={q.multi}
                delay={i * 0.045}
                disabled={revealed}
                onClick={() => onSelect(o.key)}
              />
            );
          })}
        </div>

        {revealed && (
          <motion.div
            initial={{ opacity: 0, y: 14, height: 0 }}
            animate={{ opacity: 1, y: 0, height: "auto" }}
            transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
            className="overflow-hidden"
          >
            <div
              className={cn(
                "mt-6 rounded-2xl border p-5",
                isRight ? "border-good/30 bg-good/10" : "border-bad/30 bg-bad/10"
              )}
            >
              <div className={cn("mb-2 flex items-center gap-2 text-sm font-bold", isRight ? "text-good" : "text-bad")}>
                {isRight ? <Check size={16} strokeWidth={3} /> : <X size={16} strokeWidth={3} />}
                {isRight ? "Correct" : `Incorrect — answer: ${q.answer.join(", ")}`}
              </div>
              <div className="mb-1.5 flex items-center gap-2 text-[11px] font-bold uppercase tracking-[0.14em] text-muted">
                <Lightbulb size={13} /> Rationale
              </div>
              <p className="text-[15px] leading-relaxed">{q.explanation}</p>
            </div>
          </motion.div>
        )}
      </div>
    </div>
  );
}

function IconBtn({
  active,
  onClick,
  label,
  tone,
  children,
}: {
  active: boolean;
  onClick: () => void;
  label: string;
  tone: "amber" | "violet";
  children: React.ReactNode;
}) {
  return (
    <motion.button
      whileTap={{ scale: 0.82 }}
      onClick={onClick}
      aria-label={label}
      aria-pressed={active}
      title={label}
      className={cn(
        "grid h-9 w-9 place-items-center rounded-xl border transition-colors",
        active
          ? tone === "amber"
            ? "border-amber-400/50 bg-amber-400/20 text-amber-400"
            : "border-violet-400/50 bg-violet-500/20 text-violet-300"
          : "border-line/10 bg-surface/40 text-muted hover:text-ink"
      )}
    >
      {children}
    </motion.button>
  );
}

function OptionButton({
  k,
  text,
  state,
  multi,
  delay,
  disabled,
  onClick,
}: {
  k: string;
  text: string;
  state: "idle" | "selected" | "correct" | "wrong" | "missed" | "dim";
  multi: boolean;
  delay: number;
  disabled: boolean;
  onClick: () => void;
}) {
  const styles: Record<string, string> = {
    idle: "border-line/10 bg-surface/50 hover:border-violet-400/40 hover:bg-surface/90",
    selected: "border-violet-400/70 bg-violet-500/15 shadow-[0_0_0_3px_rgb(139_92_246/0.18)]",
    correct: "border-good/60 bg-good/15",
    wrong: "border-bad/60 bg-bad/15 animate-shake",
    missed: "border-good/60 border-dashed bg-good/5",
    dim: "border-line/5 bg-surface/30 opacity-55",
  };
  const badge: Record<string, string> = {
    idle: "bg-line/10 text-muted group-hover:bg-violet-500/20 group-hover:text-violet-300",
    selected: "bg-violet-500 text-white",
    correct: "bg-good text-white",
    wrong: "bg-bad text-white",
    missed: "bg-good/20 text-good",
    dim: "bg-line/10 text-muted",
  };
  return (
    <motion.button
      type="button"
      role={multi ? "checkbox" : "radio"}
      aria-checked={state === "selected" || state === "correct" || state === "wrong"}
      disabled={disabled}
      onClick={onClick}
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: state === "dim" ? 0.55 : 1, y: 0 }}
      transition={{ delay, duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
      whileHover={disabled ? undefined : { x: 4 }}
      whileTap={disabled ? undefined : { scale: 0.985 }}
      className={cn(
        "group flex w-full items-start gap-3.5 rounded-2xl border px-4 py-3.5 text-left text-[15px] leading-snug transition-colors duration-200 sm:text-base",
        styles[state],
        disabled && "cursor-default"
      )}
    >
      <span
        className={cn(
          "mt-px grid h-7 w-7 shrink-0 place-items-center text-xs font-bold transition-colors duration-200",
          multi ? "rounded-md" : "rounded-full",
          badge[state]
        )}
      >
        {state === "correct" ? (
          <Check size={15} strokeWidth={3} />
        ) : state === "wrong" ? (
          <X size={15} strokeWidth={3} />
        ) : (
          k
        )}
      </span>
      <span className="flex-1 pt-0.5">{text}</span>
    </motion.button>
  );
}
