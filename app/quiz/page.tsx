"use client";

import { AnimatePresence, motion } from "framer-motion";
import { ArrowLeft, ArrowRight, CheckCheck, Clock, Flag, Grid3X3, X } from "lucide-react";
import { useRouter } from "next/navigation";
import { useCallback, useEffect, useRef, useState } from "react";
import Modal from "@/components/Modal";
import Navigator from "@/components/Navigator";
import QuestionCard from "@/components/QuestionCard";
import ThemeToggle from "@/components/ThemeToggle";
import { Skeleton } from "@/components/ui";
import { useApp } from "@/lib/store";
import { cn, fmtTime } from "@/lib/utils";

const variants = {
  enter: (d: number) => ({ opacity: 0, x: d * 56, scale: 0.985 }),
  center: { opacity: 1, x: 0, scale: 1 },
  exit: (d: number) => ({ opacity: 0, x: d * -56, scale: 0.985 }),
};

export default function QuizPage() {
  const app = useApp();
  const router = useRouter();
  const { session: s, byId } = app;
  const dir = useRef(1);
  const prevIndex = useRef(0);
  const [now, setNow] = useState(() => Date.now());
  const [showFinish, setShowFinish] = useState(false);
  const [showExit, setShowExit] = useState(false);
  const [showNav, setShowNav] = useState(false);

  // route guards
  useEffect(() => {
    if (!app.ready) return;
    if (!s) router.replace("/");
    else if (s.endedAt) router.replace("/results");
  }, [app.ready, s, router]);

  // clock
  useEffect(() => {
    const t = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(t);
  }, []);

  const finish = useCallback(() => {
    app.finishQuiz();
    router.push("/results");
  }, [app, router]);

  // auto finish when time is up
  const remaining = s?.limitSec ? s.limitSec - (now - s.startedAt) / 1000 : null;
  useEffect(() => {
    if (s && !s.endedAt && remaining !== null && remaining <= 0) finish();
  }, [remaining, s, finish]);

  const q = s ? byId.get(s.ids[s.index]) : undefined;
  const practice = s?.config.mode === "practice";
  const selected = (q && s?.answers[q.id]) || [];
  const revealed = !!(practice && q && s?.checked[q.id]);
  const total = s?.ids.length ?? 0;
  const answeredCount = s ? s.ids.filter((id) => s.answers[id]?.length).length : 0;
  const flaggedCount = s ? s.ids.filter((id) => s.flags[id]).length : 0;
  const isLast = !!s && s.index === total - 1;

  const go = useCallback(
    (i: number) => {
      if (!s) return;
      dir.current = i >= s.index ? 1 : -1;
      prevIndex.current = s.index;
      app.goTo(i);
    },
    [s, app]
  );

  const select = useCallback(
    (key: string) => {
      if (!q || !s || revealed) return;
      let next: string[];
      if (q.multi) {
        next = selected.includes(key) ? selected.filter((k) => k !== key) : [...selected, key];
      } else {
        next = selected.includes(key) && !practice ? [] : [key];
      }
      app.setAnswer(q.id, next);
      if (practice && !q.multi && next.length) app.checkAnswer(q.id);
    },
    [q, s, revealed, selected, practice, app]
  );

  const needsCheck = !!(practice && q && q.multi && !revealed);
  const primary = useCallback(() => {
    if (!q || !s) return;
    if (needsCheck) {
      if (selected.length) app.checkAnswer(q.id);
      return;
    }
    if (isLast) setShowFinish(true);
    else go(s.index + 1);
  }, [q, s, needsCheck, selected.length, app, isLast, go]);

  // keyboard shortcuts
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (showFinish || showExit || showNav || e.metaKey || e.ctrlKey || e.altKey) return;
      const k = e.key.toUpperCase();
      if (q && k.length === 1 && q.options.some((o) => o.key === k)) {
        e.preventDefault();
        select(k);
      } else if (e.key === "ArrowRight" && s && !isLast) go(s.index + 1);
      else if (e.key === "ArrowLeft" && s) go(s.index - 1);
      else if (e.key === "Enter") {
        e.preventDefault();
        primary();
      } else if (k === "F" && q) app.toggleFlag(q.id);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [q, s, isLast, select, go, primary, app, showFinish, showExit, showNav]);

  if (!app.ready || !s || !q || s.endedAt) {
    return (
      <main className="mx-auto max-w-3xl px-4 pt-24">
        <Skeleton className="h-10 w-48" />
        <Skeleton className="mt-6 h-96" />
      </main>
    );
  }

  const progress = ((s.index + 1) / total) * 100;
  const low = remaining !== null && remaining < 60;

  return (
    <main className="mx-auto w-full max-w-6xl px-4 pb-36 pt-4 sm:px-6 lg:px-8">
      {/* Top bar */}
      <div className="sticky top-0 z-20 -mx-4 bg-bg/70 px-4 pb-3 pt-3 backdrop-blur-xl sm:-mx-6 sm:px-6 lg:-mx-8 lg:px-8">
        <div className="flex items-center justify-between gap-3">
          <button className="btn-ghost !px-3 !py-2" onClick={() => setShowExit(true)} aria-label="Exit quiz">
            <X size={18} />
          </button>
          <div className="flex items-center gap-2.5 text-sm font-semibold tabular-nums">
            <span className="rounded-full bg-violet-500/15 px-3 py-1 text-violet-300">
              {practice ? "Practice" : "Exam"}
            </span>
            <span>
              {s.index + 1}
              <span className="text-muted"> / {total}</span>
            </span>
            {remaining !== null ? (
              <span
                className={cn(
                  "inline-flex items-center gap-1.5 rounded-full px-3 py-1",
                  low ? "animate-pulse bg-bad/15 text-bad" : "bg-line/10"
                )}
              >
                <Clock size={14} /> {fmtTime(remaining)}
              </span>
            ) : (
              <span className="hidden items-center gap-1.5 rounded-full bg-line/10 px-3 py-1 sm:inline-flex">
                <Clock size={14} /> {fmtTime((now - s.startedAt) / 1000)}
              </span>
            )}
          </div>
          <ThemeToggle />
        </div>
        <div className="mt-3 h-1.5 overflow-hidden rounded-full bg-line/10">
          <motion.div
            className="h-full rounded-full bg-gradient-to-r from-violet-500 via-fuchsia-500 to-teal-400"
            animate={{ width: `${progress}%` }}
            transition={{ type: "spring", stiffness: 140, damping: 24 }}
          />
        </div>
      </div>

      <div className="mt-4 grid gap-6 lg:grid-cols-[1fr_17rem]">
        <div className="min-w-0">
          <AnimatePresence mode="wait" custom={dir.current} initial={false}>
            <motion.div
              key={q.id}
              custom={dir.current}
              variants={variants}
              initial="enter"
              animate="center"
              exit="exit"
              transition={{ duration: 0.26, ease: [0.22, 1, 0.36, 1] }}
            >
              <QuestionCard
                q={q}
                index={s.index}
                total={total}
                selected={selected}
                revealed={revealed}
                onSelect={select}
                bookmarked={app.bookmarks.includes(q.id)}
                onBookmark={() => app.toggleBookmark(q.id)}
                flagged={!!s.flags[q.id]}
                onFlag={() => app.toggleFlag(q.id)}
              />
            </motion.div>
          </AnimatePresence>
          <p className="mt-4 hidden text-center text-xs text-muted sm:block">
            Keys: <kbd className="rounded bg-line/10 px-1.5 py-0.5">A</kbd>–
            <kbd className="rounded bg-line/10 px-1.5 py-0.5">E</kbd> choose ·{" "}
            <kbd className="rounded bg-line/10 px-1.5 py-0.5">←</kbd>
            <kbd className="ml-1 rounded bg-line/10 px-1.5 py-0.5">→</kbd> navigate ·{" "}
            <kbd className="rounded bg-line/10 px-1.5 py-0.5">Enter</kbd> next ·{" "}
            <kbd className="rounded bg-line/10 px-1.5 py-0.5">F</kbd> flag
          </p>
        </div>

        {/* Desktop navigator */}
        <aside className="hidden lg:block">
          <div className="glass sticky top-28 p-4">
            <div className="mb-3 flex items-center justify-between">
              <span className="label">Navigator</span>
              <span className="text-xs tabular-nums text-muted">
                {answeredCount}/{total} answered
              </span>
            </div>
            <Navigator session={s} byId={byId} onGo={go} />
            <div className="mt-4 flex flex-wrap gap-x-4 gap-y-1.5 text-[11px] text-muted">
              <Legend c="bg-violet-500/40" t="Answered" />
              <Legend c="bg-amber-400" t="Flagged" />
              {practice && <Legend c="bg-good/50" t="Correct" />}
              {practice && <Legend c="bg-bad/50" t="Wrong" />}
            </div>
            <button className="btn-primary mt-5 w-full" onClick={() => setShowFinish(true)}>
              <CheckCheck size={16} /> Finish quiz
            </button>
          </div>
        </aside>
      </div>

      {/* Bottom action bar */}
      <div className="fixed inset-x-0 bottom-0 z-30 px-3 pb-[max(0.75rem,env(safe-area-inset-bottom))] sm:px-6">
        <div className="glass mx-auto flex max-w-3xl items-center gap-2 p-2.5 shadow-glow">
          <button className="btn-ghost !px-4" disabled={s.index === 0} onClick={() => go(s.index - 1)} aria-label="Previous question">
            <ArrowLeft size={18} />
            <span className="hidden sm:inline">Previous</span>
          </button>
          <button className="btn-ghost !px-3 lg:hidden" onClick={() => setShowNav(true)} aria-label="Open question grid">
            <Grid3X3 size={18} />
            <span className="text-xs tabular-nums">{answeredCount}/{total}</span>
          </button>
          <div className="flex-1" />
          {flaggedCount > 0 && (
            <span className="hidden items-center gap-1 text-xs text-amber-400 sm:inline-flex">
              <Flag size={13} /> {flaggedCount}
            </span>
          )}
          <button
            className="btn-primary min-w-[8.5rem]"
            disabled={needsCheck && !selected.length}
            onClick={primary}
          >
            {needsCheck ? (
              <>Check answer <CheckCheck size={16} /></>
            ) : isLast ? (
              <>Finish <CheckCheck size={16} /></>
            ) : (
              <>Next <ArrowRight size={16} /></>
            )}
          </button>
        </div>
      </div>

      {/* Mobile navigator sheet */}
      <Modal open={showNav} onClose={() => setShowNav(false)} sheet>
        <div className="mb-3 flex items-center justify-between">
          <span className="font-semibold">Jump to question</span>
          <span className="text-xs text-muted">{answeredCount}/{total} answered</span>
        </div>
        <div className="max-h-[50vh] overflow-y-auto p-1">
          <Navigator
            session={s}
            byId={byId}
            size="sm"
            onGo={(i) => {
              go(i);
              setShowNav(false);
            }}
          />
        </div>
        <button className="btn-primary mt-4 w-full" onClick={() => { setShowNav(false); setShowFinish(true); }}>
          <CheckCheck size={16} /> Finish quiz
        </button>
      </Modal>

      {/* Finish dialog */}
      <Modal open={showFinish} onClose={() => setShowFinish(false)}>
        <h3 className="font-display text-2xl font-semibold">Finish this quiz?</h3>
        <p className="mt-2 text-sm text-muted">
          You answered <b className="text-ink">{answeredCount}</b> of {total} questions.
          {total - answeredCount > 0 && (
            <> <b className="text-bad">{total - answeredCount}</b> unanswered will count as incorrect.</>
          )}
          {flaggedCount > 0 && <> You have {flaggedCount} flagged for review.</>}
        </p>
        <div className="mt-6 flex gap-2">
          <button className="btn-ghost flex-1" onClick={() => setShowFinish(false)}>Keep going</button>
          <button className="btn-primary flex-1" onClick={finish}>See my score</button>
        </div>
      </Modal>

      {/* Exit dialog */}
      <Modal open={showExit} onClose={() => setShowExit(false)}>
        <h3 className="font-display text-2xl font-semibold">Leave the quiz?</h3>
        <p className="mt-2 text-sm text-muted">
          Your progress is saved on this device — you can resume from the home page any time.
        </p>
        <div className="mt-6 flex flex-col gap-2 sm:flex-row">
          <button className="btn-ghost flex-1" onClick={() => setShowExit(false)}>Stay</button>
          <button className="btn-ghost flex-1" onClick={() => router.push("/")}>Save &amp; exit</button>
          <button
            className="btn flex-1 bg-bad/15 text-bad hover:bg-bad/25"
            onClick={() => {
              app.clearSession();
              router.push("/");
            }}
          >
            Discard
          </button>
        </div>
      </Modal>
    </main>
  );
}

function Legend({ c, t }: { c: string; t: string }) {
  return (
    <span className="inline-flex items-center gap-1.5">
      <span className={cn("h-2.5 w-2.5 rounded-sm", c)} /> {t}
    </span>
  );
}
