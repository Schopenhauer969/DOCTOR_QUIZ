"use client";

import { AnimatePresence, motion } from "framer-motion";
import {
  Bookmark,
  BookmarkCheck,
  Check,
  ChevronDown,
  Clock,
  Flag,
  Home,
  MinusCircle,
  RotateCcw,
  Target,
  X,
  XCircle,
} from "lucide-react";
import { useRouter } from "next/navigation";
import { useEffect, useMemo, useState } from "react";
import Confetti from "@/components/Confetti";
import ScoreRing from "@/components/ScoreRing";
import ThemeToggle from "@/components/ThemeToggle";
import { Segmented, Skeleton } from "@/components/ui";
import { useApp } from "@/lib/store";
import { BOOKS, type Question } from "@/lib/types";
import { cn, fmtTime, pct, setsEqual } from "@/lib/utils";

type Tab = "all" | "wrong" | "flagged" | "skipped";

export default function ResultsPage() {
  const app = useApp();
  const router = useRouter();
  const s = app.session;
  const [tab, setTab] = useState<Tab>("all");
  const [open, setOpen] = useState<string | null>(null);

  useEffect(() => {
    if (!app.ready) return;
    if (!s) router.replace("/");
    else if (!s.endedAt) router.replace("/quiz");
  }, [app.ready, s, router]);

  const rows = useMemo(() => {
    if (!s) return [];
    return s.ids
      .map((id, i) => {
        const q = app.byId.get(id);
        if (!q) return null;
        const picked = s.answers[id] || [];
        const skipped = picked.length === 0;
        return { q, i, picked, skipped, ok: !skipped && setsEqual(picked, q.answer), flagged: !!s.flags[id] };
      })
      .filter(Boolean) as { q: Question; i: number; picked: string[]; skipped: boolean; ok: boolean; flagged: boolean }[];
  }, [s, app.byId]);

  const correct = rows.filter((r) => r.ok).length;
  const skipped = rows.filter((r) => r.skipped).length;
  const wrong = rows.length - correct - skipped;
  const score = pct(correct, rows.length);
  const seconds = s?.endedAt ? Math.round((s.endedAt - s.startedAt) / 1000) : 0;

  const byChapter = useMemo(() => {
    const m = new Map<string, { title: string; book: string; n: number; ok: number }>();
    for (const r of rows) {
      const k = r.q.chapterKey;
      const cur = m.get(k) || { title: r.q.chapterTitle, book: BOOKS[r.q.book].short, n: 0, ok: 0 };
      cur.n++;
      if (r.ok) cur.ok++;
      m.set(k, cur);
    }
    return [...m.values()].sort((a, b) => pct(a.ok, a.n) - pct(b.ok, b.n));
  }, [rows]);

  if (!app.ready || !s?.endedAt) {
    return (
      <main className="mx-auto max-w-3xl px-4 pt-24">
        <Skeleton className="h-64" />
      </main>
    );
  }

  const shown = rows.filter((r) =>
    tab === "all" ? true : tab === "wrong" ? !r.ok && !r.skipped : tab === "flagged" ? r.flagged : r.skipped
  );

  const headline =
    score >= 90 ? "Outstanding!" : score >= 75 ? "Great work" : score >= 60 ? "Solid effort" : score >= 40 ? "Keep going" : "Time to review";
  const sub =
    score >= 75
      ? "You clearly know this material."
      : score >= 50
      ? "You’re getting there — review the misses below."
      : "Every miss is a chance to learn. Review the rationales below.";

  const retryIds = rows.filter((r) => !r.ok).map((r) => r.q.id);

  const retry = () => {
    if (app.startQuiz({ ...s.config, mode: "practice", timed: false, count: 0 }, retryIds)) router.push("/quiz");
  };
  const again = () => {
    if (app.startQuiz(s.config)) router.push("/quiz");
  };

  return (
    <main className="mx-auto w-full max-w-4xl px-4 pb-24 pt-5 sm:px-6">
      {score >= 70 && <Confetti />}

      <div className="flex items-center justify-between">
        <button
          className="btn-ghost !px-4 !py-2.5"
          onClick={() => {
            app.clearSession();
            router.push("/");
          }}
        >
          <Home size={16} /> Home
        </button>
        <ThemeToggle />
      </div>

      {/* Score card */}
      <motion.section
        initial={{ opacity: 0, y: 24, scale: 0.97 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
        className="glass mt-6 overflow-hidden p-6 sm:p-10"
      >
        <div className="flex flex-col items-center gap-8 md:flex-row md:gap-12">
          <ScoreRing value={score} />
          <div className="flex-1 text-center md:text-left">
            <p className="label">{s.config.mode === "exam" ? "Exam" : "Practice"} complete</p>
            <h1 className="mt-2 font-display text-4xl font-semibold sm:text-5xl">{headline}</h1>
            <p className="mt-2 text-muted">{sub}</p>
            <div className="mt-6 grid grid-cols-2 gap-3 sm:grid-cols-4">
              <Stat icon={<Check size={16} />} v={correct} l="Correct" c="text-good" />
              <Stat icon={<XCircle size={16} />} v={wrong} l="Wrong" c="text-bad" />
              <Stat icon={<MinusCircle size={16} />} v={skipped} l="Skipped" c="text-amber-400" />
              <Stat icon={<Clock size={16} />} v={fmtTime(seconds)} l="Time" c="text-violet-300" />
            </div>
          </div>
        </div>
        <div className="mt-8 flex flex-col gap-2.5 sm:flex-row">
          <button className="btn-primary flex-1" onClick={retry} disabled={retryIds.length === 0}>
            <RotateCcw size={16} /> Retry {retryIds.length} missed
          </button>
          <button className="btn-ghost flex-1" onClick={again}>
            <Target size={16} /> New quiz, same settings
          </button>
        </div>
      </motion.section>

      {/* By chapter */}
      {byChapter.length > 1 && (
        <section className="mt-8">
          <h2 className="mb-3 text-sm font-semibold tracking-wide">Performance by chapter</h2>
          <div className="glass divide-y divide-line/10">
            {byChapter.slice(0, 12).map((c, i) => {
              const p = pct(c.ok, c.n);
              return (
                <div key={c.title + c.book} className="flex items-center gap-4 px-5 py-3">
                  <div className="min-w-0 flex-1">
                    <div className="truncate text-sm font-medium">{c.title}</div>
                    <div className="text-[11px] text-muted">{c.book} · {c.ok}/{c.n}</div>
                  </div>
                  <div className="h-2 w-28 overflow-hidden rounded-full bg-line/10 sm:w-48">
                    <motion.div
                      className={cn("h-full rounded-full", p >= 70 ? "bg-good" : p >= 40 ? "bg-violet-500" : "bg-bad")}
                      initial={{ width: 0 }}
                      animate={{ width: `${p}%` }}
                      transition={{ delay: 0.3 + i * 0.05, duration: 0.8, ease: "easeOut" }}
                    />
                  </div>
                  <div className="w-10 text-right text-sm font-bold tabular-nums">{p}%</div>
                </div>
              );
            })}
          </div>
        </section>
      )}

      {/* Review */}
      <section className="mt-10">
        <div className="mb-4 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <h2 className="text-sm font-semibold tracking-wide">Review answers</h2>
          <Segmented<Tab>
            className="sm:w-auto"
            value={tab}
            onChange={setTab}
            options={[
              { value: "all", label: `All ${rows.length}` },
              { value: "wrong", label: `Wrong ${wrong}` },
              { value: "flagged", label: `Flagged ${rows.filter((r) => r.flagged).length}` },
              { value: "skipped", label: `Skipped ${skipped}` },
            ]}
          />
        </div>
        <div className="space-y-3">
          <AnimatePresence initial={false} mode="popLayout">
            {shown.length === 0 && (
              <motion.div key="empty" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="glass-soft p-8 text-center text-muted">
                Nothing here — nice.
              </motion.div>
            )}
            {shown.map((r) => {
              const isOpen = open === r.q.id;
              return (
                <motion.div
                  layout
                  key={r.q.id}
                  initial={{ opacity: 0, y: 12 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, scale: 0.97 }}
                  transition={{ duration: 0.3 }}
                  className="glass-soft overflow-hidden"
                >
                  <button
                    className="flex w-full items-start gap-3.5 p-4 text-left"
                    onClick={() => setOpen(isOpen ? null : r.q.id)}
                    aria-expanded={isOpen}
                  >
                    <span
                      className={cn(
                        "mt-0.5 grid h-7 w-7 shrink-0 place-items-center rounded-full",
                        r.ok ? "bg-good/20 text-good" : r.skipped ? "bg-amber-400/20 text-amber-400" : "bg-bad/20 text-bad"
                      )}
                    >
                      {r.ok ? <Check size={15} strokeWidth={3} /> : r.skipped ? <MinusCircle size={15} /> : <X size={15} strokeWidth={3} />}
                    </span>
                    <span className="min-w-0 flex-1">
                      <span className="flex flex-wrap items-center gap-2 text-[11px] text-muted">
                        <b className="text-ink">Q{r.i + 1}</b> · {BOOKS[r.q.book].short} · Ch. {r.q.chapter}
                        {r.flagged && <Flag size={12} className="text-amber-400" />}
                      </span>
                      <span className={cn("mt-1 block text-[15px] leading-snug", !isOpen && "line-clamp-2")}>{r.q.stem}</span>
                    </span>
                    <ChevronDown size={18} className={cn("mt-1 shrink-0 text-muted transition-transform", isOpen && "rotate-180")} />
                  </button>
                  <AnimatePresence initial={false}>
                    {isOpen && (
                      <motion.div
                        initial={{ height: 0, opacity: 0 }}
                        animate={{ height: "auto", opacity: 1 }}
                        exit={{ height: 0, opacity: 0 }}
                        transition={{ duration: 0.3, ease: [0.22, 1, 0.36, 1] }}
                        className="overflow-hidden"
                      >
                        <div className="space-y-2 border-t border-line/10 px-4 pb-5 pt-4">
                          {r.q.context && (
                            <div className="rounded-xl border border-teal-400/25 bg-teal-500/10 p-3 text-sm leading-relaxed">
                              <b className="text-teal-400">Case: </b>
                              {r.q.context}
                            </div>
                          )}
                          {r.q.options.map((o) => {
                            const isC = r.q.answer.includes(o.key);
                            const isP = r.picked.includes(o.key);
                            return (
                              <div
                                key={o.key}
                                className={cn(
                                  "flex items-start gap-3 rounded-xl border px-3 py-2.5 text-sm",
                                  isC ? "border-good/50 bg-good/10" : isP ? "border-bad/50 bg-bad/10" : "border-line/10 opacity-70"
                                )}
                              >
                                <span
                                  className={cn(
                                    "grid h-6 w-6 shrink-0 place-items-center rounded-full text-[11px] font-bold",
                                    isC ? "bg-good text-white" : isP ? "bg-bad text-white" : "bg-line/10 text-muted"
                                  )}
                                >
                                  {o.key}
                                </span>
                                <span className="flex-1 pt-0.5">{o.text}</span>
                                {isP && <span className="text-[10px] font-bold uppercase tracking-wider text-muted">your answer</span>}
                              </div>
                            );
                          })}
                          <div className="mt-3 rounded-xl bg-line/5 p-4 text-sm leading-relaxed">
                            <div className="label mb-1">Rationale</div>
                            {r.q.explanation}
                          </div>
                          <button
                            onClick={() => app.toggleBookmark(r.q.id)}
                            className="mt-1 inline-flex items-center gap-2 text-xs font-semibold text-muted transition hover:text-ink"
                          >
                            {app.bookmarks.includes(r.q.id) ? <BookmarkCheck size={14} className="text-violet-300" /> : <Bookmark size={14} />}
                            {app.bookmarks.includes(r.q.id) ? "Saved for later" : "Save for later"}
                          </button>
                        </div>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </motion.div>
              );
            })}
          </AnimatePresence>
        </div>
      </section>
    </main>
  );
}

function Stat({ icon, v, l, c }: { icon: React.ReactNode; v: React.ReactNode; l: string; c: string }) {
  return (
    <div className="rounded-2xl border border-line/10 bg-surface/50 px-3 py-3 text-center md:text-left">
      <div className={cn("flex items-center justify-center gap-1.5 md:justify-start", c)}>{icon}</div>
      <div className="mt-1 text-2xl font-bold tabular-nums">{v}</div>
      <div className="text-[11px] uppercase tracking-wider text-muted">{l}</div>
    </div>
  );
}
