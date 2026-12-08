"use client";

import { AnimatePresence, motion } from "framer-motion";
import {
  ArrowRight,
  Bookmark,
  Dices,
  Flame,
  History,
  Layers,
  PlayCircle,
  RotateCcw,
  Sparkles,
  Target,
  Timer,
  Trophy,
} from "lucide-react";
import { useRouter } from "next/navigation";
import { useMemo, useState } from "react";
import BookCard from "@/components/BookCard";
import ChapterPicker, { buildChapters } from "@/components/ChapterPicker";
import ThemeToggle from "@/components/ThemeToggle";
import { Segmented, SectionTitle, Skeleton, Toggle } from "@/components/ui";
import { useApp } from "@/lib/store";
import { BOOKS, type Book, type Filter, type QuizConfig } from "@/lib/types";
import { cn, fmtTime, pct, timeAgo } from "@/lib/utils";

const fade = {
  hidden: { opacity: 0, y: 18 },
  show: (i: number) => ({
    opacity: 1,
    y: 0,
    transition: { delay: 0.06 * i, duration: 0.5, ease: [0.22, 1, 0.36, 1] as const },
  }),
};

const DEFAULT: QuizConfig = {
  sources: ["tumor", "devita"],
  chapters: [],
  filter: "all",
  count: 25,
  mode: "exam",
  timed: false,
  shuffle: true,
};

export default function Home() {
  const app = useApp();
  const router = useRouter();
  const [cfg, setCfg] = useState<QuizConfig>(DEFAULT);
  const set = (p: Partial<QuizConfig>) => setCfg((c) => ({ ...c, ...p }));

  const chapters = useMemo(() => buildChapters(app.questions), [app.questions]);

  const bookStats = useMemo(() => {
    const out: Record<Book, { total: number; chapters: number; mastered: number; attempted: number }> = {
      tumor: { total: 0, chapters: 0, mastered: 0, attempted: 0 },
      devita: { total: 0, chapters: 0, mastered: 0, attempted: 0 },
    };
    for (const q of app.questions) {
      const o = out[q.book];
      o.total++;
      const st = app.stats[q.id];
      if (st) {
        o.attempted++;
        if (st.last === "c") o.mastered++;
      }
    }
    for (const c of chapters) out[c.book].chapters++;
    return out;
  }, [app.questions, app.stats, chapters]);

  const available = useMemo(
    () => (app.ready ? app.selectQuestions({ ...cfg, count: 0 }).length : 0),
    [app.ready, app.selectQuestions, cfg] // eslint-disable-line react-hooks/exhaustive-deps
  );
  const effective = cfg.count > 0 ? Math.min(cfg.count, available) : available;

  const missedCount = useMemo(
    () => Object.values(app.stats).filter((s) => s.last === "w").length,
    [app.stats]
  );
  const totalAttempted = Object.keys(app.stats).length;
  const totalMastered = Object.values(app.stats).filter((s) => s.last === "c").length;

  const toggleSource = (b: Book) => {
    const has = cfg.sources.includes(b);
    if (has && cfg.sources.length === 1) return; // keep at least one
    const sources = has ? cfg.sources.filter((x) => x !== b) : [...cfg.sources, b];
    set({ sources, chapters: cfg.chapters.filter((k) => sources.some((s) => k.startsWith(s + ":"))) });
  };

  const start = (config: QuizConfig) => {
    if (app.startQuiz(config)) router.push("/quiz");
  };

  const quick: { icon: React.ReactNode; title: string; sub: string; cfg: QuizConfig; disabled?: boolean }[] = [
    {
      icon: <Sparkles size={20} />,
      title: "Quick 20",
      sub: "Random mix · instant feedback",
      cfg: { ...DEFAULT, count: 20, mode: "practice" },
    },
    {
      icon: <Trophy size={20} />,
      title: "Mock exam",
      sub: "100 questions · timed",
      cfg: { ...DEFAULT, count: 100, mode: "exam", timed: true },
    },
    {
      icon: <Flame size={20} />,
      title: "Fix my mistakes",
      sub: missedCount ? `${missedCount} to review` : "Nothing missed yet",
      cfg: { ...DEFAULT, filter: "missed", count: 0, mode: "practice" },
      disabled: missedCount === 0,
    },
  ];

  const s = app.session;
  const answered = s ? s.ids.filter((id) => s.answers[id]?.length).length : 0;

  return (
    <main className="mx-auto w-full max-w-6xl px-4 pb-40 pt-5 sm:px-6 lg:px-8">
      {/* Header */}
      <motion.header
        initial={{ opacity: 0, y: -12 }}
        animate={{ opacity: 1, y: 0 }}
        className="flex items-center justify-between"
      >
        <div className="flex items-center gap-3">
          <div className="grid h-10 w-10 place-items-center rounded-2xl bg-gradient-to-br from-violet-500 to-fuchsia-600 font-display text-lg font-bold text-white shadow-[0_8px_24px_-8px_rgb(139_92_246/0.9)]">
            O
          </div>
          <div className="leading-tight">
            <div className="font-display text-lg font-semibold">OncoQuiz</div>
            <div className="text-[11px] text-muted">Medical oncology question bank</div>
          </div>
        </div>
        <ThemeToggle />
      </motion.header>

      {/* Hero */}
      <section className="mt-10 sm:mt-14">
        <motion.p custom={0} variants={fade} initial="hidden" animate="show" className="label">
          Board-style practice · 2 books · every chapter
        </motion.p>
        <motion.h1
          custom={1}
          variants={fade}
          initial="hidden"
          animate="show"
          className="mt-3 max-w-3xl font-display text-4xl font-semibold leading-[1.08] tracking-tight sm:text-6xl"
        >
          Master oncology,{" "}
          <span className="bg-gradient-to-r from-violet-400 via-fuchsia-400 to-teal-300 bg-clip-text text-transparent">
            one question at a time.
          </span>
        </motion.h1>
        <motion.p custom={2} variants={fade} initial="hidden" animate="show" className="mt-4 max-w-xl text-base text-muted sm:text-lg">
          Every review question from <em>Tumor Board Review</em> and the <em>DeVita PPO Review</em>, with
          the book’s own answers and rationales.
        </motion.p>

        <motion.div custom={3} variants={fade} initial="hidden" animate="show" className="mt-6 flex flex-wrap gap-2.5">
          {app.ready ? (
            <>
              <span className="chip border-line/15 bg-surface/60"><Layers size={13} /> {app.questions.length.toLocaleString()} questions</span>
              <span className="chip border-line/15 bg-surface/60"><Target size={13} /> {totalMastered} mastered</span>
              <span className="chip border-line/15 bg-surface/60"><Flame size={13} /> {missedCount} to revisit</span>
              <span className="chip border-line/15 bg-surface/60"><Bookmark size={13} /> {app.bookmarks.length} saved</span>
            </>
          ) : (
            <Skeleton className="h-7 w-72" />
          )}
        </motion.div>
      </section>

      {/* Resume */}
      <AnimatePresence>
        {app.ready && s && (
          <motion.div
            initial={{ opacity: 0, y: 14, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, height: 0 }}
            className="glass mt-8 flex flex-col gap-4 p-5 sm:flex-row sm:items-center sm:justify-between"
          >
            <div className="flex items-center gap-4">
              <div className="grid h-12 w-12 place-items-center rounded-2xl bg-gradient-to-br from-teal-400 to-cyan-500 text-white">
                <PlayCircle size={24} />
              </div>
              <div>
                <div className="font-semibold">
                  {s.endedAt ? "Your last quiz is finished" : "You have a quiz in progress"}
                </div>
                <div className="text-sm text-muted">
                  {s.endedAt
                    ? `${s.ids.length} questions · ${s.config.mode === "exam" ? "Exam" : "Practice"} mode`
                    : `${answered} of ${s.ids.length} answered · ${s.config.mode === "exam" ? "Exam" : "Practice"} mode`}
                </div>
              </div>
            </div>
            <div className="flex gap-2">
              <button className="btn-ghost" onClick={() => app.clearSession()}>
                Discard
              </button>
              <button className="btn-primary" onClick={() => router.push(s.endedAt ? "/results" : "/quiz")}>
                {s.endedAt ? "View results" : "Resume"} <ArrowRight size={16} />
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Quick start */}
      <section className="mt-10">
        <SectionTitle title="Quick start" />
        <div className="grid gap-3 sm:grid-cols-3">
          {quick.map((q, i) => (
            <motion.button
              key={q.title}
              custom={i}
              variants={fade}
              initial="hidden"
              animate="show"
              whileHover={q.disabled ? undefined : { y: -4 }}
              whileTap={q.disabled ? undefined : { scale: 0.97 }}
              disabled={!app.ready || q.disabled}
              onClick={() => start(q.cfg)}
              className="glass group flex items-center gap-4 p-4 text-left transition disabled:cursor-not-allowed disabled:opacity-45"
            >
              <span className="grid h-11 w-11 shrink-0 place-items-center rounded-2xl bg-violet-500/15 text-violet-300 transition group-hover:bg-violet-500 group-hover:text-white">
                {q.icon}
              </span>
              <span className="min-w-0 flex-1">
                <span className="block font-semibold">{q.title}</span>
                <span className="block truncate text-xs text-muted">{q.sub}</span>
              </span>
              <ArrowRight size={18} className="text-muted transition group-hover:translate-x-1 group-hover:text-ink" />
            </motion.button>
          ))}
        </div>
      </section>

      {/* Build a quiz */}
      <section className="mt-12">
        <SectionTitle n={1} title="Choose your books" />
        <div className="grid gap-4 md:grid-cols-2">
          {app.ready ? (
            (["tumor", "devita"] as Book[]).map((b) => (
              <BookCard
                key={b}
                book={b}
                selected={cfg.sources.includes(b)}
                onToggle={() => toggleSource(b)}
                {...bookStats[b]}
              />
            ))
          ) : (
            <>
              <Skeleton className="h-64" />
              <Skeleton className="h-64" />
            </>
          )}
        </div>

        <div className="mt-10 grid gap-8 lg:grid-cols-[1.25fr_1fr]">
          <div>
            <SectionTitle
              n={2}
              title="Pick chapters"
              right={
                <span className="text-xs text-muted">
                  {cfg.chapters.length ? `${cfg.chapters.length} selected` : "All chapters"}
                </span>
              }
            />
            <div className="glass max-h-[34rem] overflow-y-auto p-4">
              {app.ready ? (
                <ChapterPicker
                  chapters={chapters}
                  sources={cfg.sources}
                  selected={cfg.chapters}
                  onChange={(chapters) => set({ chapters })}
                />
              ) : (
                <Skeleton className="h-64" />
              )}
            </div>
            <p className="mt-2 text-xs text-muted">Leave empty to include every chapter of the selected books.</p>
          </div>

          <div className="space-y-6">
            <div>
              <SectionTitle n={3} title="Mode" />
              <Segmented
                value={cfg.mode}
                onChange={(mode) => set({ mode })}
                options={[
                  { value: "exam", label: "Exam", sub: "score at the end" },
                  { value: "practice", label: "Practice", sub: "instant feedback" },
                ]}
              />
            </div>
            <div>
              <SectionTitle n={4} title="Questions" />
              <Segmented
                value={cfg.count}
                onChange={(count) => set({ count })}
                options={[
                  { value: 10, label: "10" },
                  { value: 25, label: "25" },
                  { value: 50, label: "50" },
                  { value: 100, label: "100" },
                  { value: 0, label: "All" },
                ]}
              />
            </div>
            <div>
              <SectionTitle n={5} title="Which questions?" />
              <Segmented<Filter>
                value={cfg.filter}
                onChange={(filter) => set({ filter })}
                options={[
                  { value: "all", label: "All" },
                  { value: "new", label: "New" },
                  { value: "missed", label: "Missed" },
                  { value: "bookmarked", label: "Saved" },
                ]}
              />
            </div>
            <div className="space-y-2">
              <Toggle
                checked={cfg.shuffle}
                onChange={(shuffle) => set({ shuffle })}
                label="Shuffle questions"
                hint="Off keeps book order"
              />
              <Toggle
                checked={cfg.timed}
                onChange={(timed) => set({ timed })}
                label="Timed"
                hint="72 seconds per question"
              />
            </div>
          </div>
        </div>
      </section>

      {/* History */}
      {app.ready && app.history.length > 0 && (
        <section className="mt-14">
          <SectionTitle
            title="Recent quizzes"
            right={
              <button
                className="flex items-center gap-1.5 text-xs font-semibold text-muted transition hover:text-ink"
                onClick={() => confirm("Reset all progress, bookmarks and history?") && app.resetProgress()}
              >
                <RotateCcw size={13} /> Reset progress
              </button>
            }
          />
          <div className="grid gap-2.5 sm:grid-cols-2 lg:grid-cols-3">
            {app.history.slice(0, 6).map((h, i) => {
              const p = pct(h.correct, h.total);
              return (
                <motion.div
                  key={h.id}
                  custom={i}
                  variants={fade}
                  initial="hidden"
                  whileInView="show"
                  viewport={{ once: true }}
                  className="glass-soft flex items-center gap-4 p-4"
                >
                  <div
                    className={cn(
                      "grid h-12 w-12 shrink-0 place-items-center rounded-2xl text-sm font-bold tabular-nums",
                      p >= 70 ? "bg-good/15 text-good" : p >= 50 ? "bg-violet-500/15 text-violet-300" : "bg-bad/15 text-bad"
                    )}
                  >
                    {p}%
                  </div>
                  <div className="min-w-0">
                    <div className="truncate text-sm font-semibold">
                      {h.correct}/{h.total} · {h.mode === "exam" ? "Exam" : "Practice"}
                    </div>
                    <div className="truncate text-xs text-muted">
                      {h.label} · {fmtTime(h.seconds)} · {timeAgo(h.date)}
                    </div>
                  </div>
                </motion.div>
              );
            })}
          </div>
          <p className="mt-3 flex items-center gap-2 text-xs text-muted">
            <History size={13} /> {totalAttempted} unique questions attempted so far
          </p>
        </section>
      )}

      <footer className="mt-16 text-center text-xs text-muted">
        Questions, answers and rationales are drawn from the two uploaded books for personal study.
      </footer>

      {/* Sticky start bar */}
      <div className="fixed inset-x-0 bottom-0 z-30 px-3 pb-[max(0.75rem,env(safe-area-inset-bottom))] sm:px-6">
        <motion.div
          initial={{ y: 80, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{ delay: 0.4, type: "spring", stiffness: 260, damping: 26 }}
          className="glass mx-auto flex max-w-3xl items-center justify-between gap-3 p-2.5 pl-5 shadow-glow"
        >
          <div className="min-w-0">
            <div className="text-sm font-semibold tabular-nums">
              {app.ready ? `${effective} question${effective === 1 ? "" : "s"}` : "Loading bank…"}
            </div>
            <div className="flex items-center gap-2 truncate text-xs text-muted">
              {cfg.mode === "exam" ? "Exam" : "Practice"}
              {cfg.timed && (
                <span className="inline-flex items-center gap-1">
                  · <Timer size={11} /> {fmtTime(effective * 72)}
                </span>
              )}
              {cfg.shuffle && (
                <span className="inline-flex items-center gap-1">
                  · <Dices size={11} /> shuffled
                </span>
              )}
              {cfg.sources.length === 1 && <span>· {BOOKS[cfg.sources[0]].short}</span>}
            </div>
          </div>
          <button className="btn-primary shrink-0" disabled={!app.ready || effective === 0} onClick={() => start(cfg)}>
            {effective === 0 && app.ready ? "No matches" : "Start quiz"} <ArrowRight size={16} />
          </button>
        </motion.div>
      </div>
    </main>
  );
}
