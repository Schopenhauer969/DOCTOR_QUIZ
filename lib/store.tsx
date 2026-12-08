"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from "react";
import type {
  HistoryItem,
  QStat,
  QuizConfig,
  Question,
  RawQ,
  Session,
} from "./types";
import { BOOKS } from "./types";
import { setsEqual, shuffle } from "./utils";

interface Store {
  ready: boolean;
  loadError: boolean;
  questions: Question[];
  byId: Map<string, Question>;
  stats: Record<string, QStat>;
  bookmarks: string[];
  history: HistoryItem[];
  session: Session | null;
  // selection
  selectQuestions: (config: QuizConfig) => Question[];
  startQuiz: (config: QuizConfig, fixedIds?: string[]) => boolean;
  setAnswer: (id: string, keys: string[]) => void;
  checkAnswer: (id: string) => void;
  toggleFlag: (id: string) => void;
  goTo: (index: number) => void;
  finishQuiz: () => void;
  clearSession: () => void;
  toggleBookmark: (id: string) => void;
  resetProgress: () => void;
  isCorrect: (q: Question, picked: string[] | undefined) => boolean;
}

const Ctx = createContext<Store | null>(null);

const LS_DATA = "oncoquiz:v1";
const LS_SESSION = "oncoquiz:session";

function normalize(raw: RawQ[]): Question[] {
  return raw.map((r, i) => ({
    id: r.id,
    book: r.book,
    chapter: r.ch,
    chapterKey: `${r.book}:${r.ch}`,
    chapterTitle: r.ct,
    stem: r.q,
    context: r.c || "",
    options: r.o.map(([key, text]) => ({ key, text })),
    answer: r.a,
    multi: r.a.length > 1,
    explanation: r.e,
    order: i,
  }));
}

export function AppProvider({ children }: { children: ReactNode }) {
  const [questions, setQuestions] = useState<Question[]>([]);
  const [loadError, setLoadError] = useState(false);
  const [stats, setStats] = useState<Record<string, QStat>>({});
  const [bookmarks, setBookmarks] = useState<string[]>([]);
  const [history, setHistory] = useState<HistoryItem[]>([]);
  const [session, setSession] = useState<Session | null>(null);
  const [hydrated, setHydrated] = useState(false);
  const recorded = useRef<string | null>(null);

  // Load question bank
  useEffect(() => {
    let alive = true;
    fetch("/questions.json")
      .then((r) => r.json())
      .then((raw: RawQ[]) => alive && setQuestions(normalize(raw)))
      .catch(() => alive && setLoadError(true));
    return () => {
      alive = false;
    };
  }, []);

  // Hydrate persisted state
  useEffect(() => {
    try {
      const d = JSON.parse(localStorage.getItem(LS_DATA) || "null");
      if (d) {
        setStats(d.stats || {});
        setBookmarks(d.bookmarks || []);
        setHistory(d.history || []);
      }
      const s = JSON.parse(localStorage.getItem(LS_SESSION) || "null");
      if (s) {
        if (s.endedAt) recorded.current = s.id;
        setSession(s);
      }
    } catch {
      /* ignore */
    }
    setHydrated(true);
  }, []);

  useEffect(() => {
    if (!hydrated) return;
    try {
      localStorage.setItem(LS_DATA, JSON.stringify({ stats, bookmarks, history }));
    } catch {
      /* ignore */
    }
  }, [stats, bookmarks, history, hydrated]);

  useEffect(() => {
    if (!hydrated) return;
    try {
      if (session) localStorage.setItem(LS_SESSION, JSON.stringify(session));
      else localStorage.removeItem(LS_SESSION);
    } catch {
      /* ignore */
    }
  }, [session, hydrated]);

  const byId = useMemo(() => new Map(questions.map((q) => [q.id, q])), [questions]);

  const isCorrect = useCallback(
    (q: Question, picked: string[] | undefined) => !!picked && setsEqual(picked, q.answer),
    []
  );

  const selectQuestions = useCallback(
    (config: QuizConfig) => {
      const chapSet = new Set(config.chapters);
      const bm = new Set(bookmarks);
      let pool = questions.filter((q) => {
        if (!config.sources.includes(q.book)) return false;
        if (chapSet.size && !chapSet.has(q.chapterKey)) return false;
        const st = stats[q.id];
        if (config.filter === "new") return !st;
        if (config.filter === "missed") return !!st && st.last === "w";
        if (config.filter === "bookmarked") return bm.has(q.id);
        return true;
      });
      pool = config.shuffle ? shuffle(pool) : pool.slice().sort((a, b) => a.order - b.order);
      if (config.count > 0) pool = pool.slice(0, config.count);
      return pool;
    },
    [questions, stats, bookmarks]
  );

  const startQuiz = useCallback(
    (config: QuizConfig, fixedIds?: string[]) => {
      const ids = fixedIds ?? selectQuestions(config).map((q) => q.id);
      if (!ids.length) return false;
      const limitSec = config.timed ? Math.round(ids.length * 72) : undefined;
      recorded.current = null;
      setSession({
        id: String(Date.now()),
        config,
        ids,
        answers: {},
        checked: {},
        flags: {},
        index: 0,
        startedAt: Date.now(),
        limitSec,
      });
      return true;
    },
    [selectQuestions]
  );

  const patch = useCallback((fn: (s: Session) => Session) => {
    setSession((s) => (s && !s.endedAt ? fn(s) : s));
  }, []);

  const setAnswer = useCallback(
    (id: string, keys: string[]) => patch((s) => ({ ...s, answers: { ...s.answers, [id]: keys } })),
    [patch]
  );
  const checkAnswer = useCallback(
    (id: string) => patch((s) => ({ ...s, checked: { ...s.checked, [id]: true } })),
    [patch]
  );
  const toggleFlag = useCallback(
    (id: string) => patch((s) => ({ ...s, flags: { ...s.flags, [id]: !s.flags[id] } })),
    [patch]
  );
  const goTo = useCallback(
    (index: number) =>
      patch((s) => ({ ...s, index: Math.max(0, Math.min(s.ids.length - 1, index)) })),
    [patch]
  );

  const finishQuiz = useCallback(() => {
    setSession((s) => {
      if (!s || s.endedAt) return s;
      return { ...s, endedAt: Date.now() };
    });
  }, []);

  // Record results once when a session ends
  useEffect(() => {
    if (!session?.endedAt || recorded.current === session.id || !questions.length) return;
    recorded.current = session.id;
    let correct = 0;
    setStats((prev) => {
      const next = { ...prev };
      for (const id of session.ids) {
        const q = byId.get(id);
        const picked = session.answers[id];
        if (!q || !picked || !picked.length) continue; // unanswered: not counted as attempt
        const ok = setsEqual(picked, q.answer);
        const cur = next[id] || { c: 0, w: 0, last: ok ? "c" : "w" };
        next[id] = { c: cur.c + (ok ? 1 : 0), w: cur.w + (ok ? 0 : 1), last: ok ? "c" : "w" };
      }
      return next;
    });
    for (const id of session.ids) {
      const q = byId.get(id);
      if (q && setsEqual(session.answers[id] || [], q.answer)) correct++;
    }
    const srcLabel =
      session.config.sources.length === 2 ? "Both books" : BOOKS[session.config.sources[0]].short;
    setHistory((h) =>
      [
        {
          id: session.id,
          date: session.endedAt!,
          mode: session.config.mode,
          total: session.ids.length,
          correct,
          seconds: Math.round((session.endedAt! - session.startedAt) / 1000),
          label: srcLabel,
        },
        ...h,
      ].slice(0, 30)
    );
  }, [session, byId, questions.length]);

  const clearSession = useCallback(() => setSession(null), []);

  const toggleBookmark = useCallback(
    (id: string) =>
      setBookmarks((b) => (b.includes(id) ? b.filter((x) => x !== id) : [...b, id])),
    []
  );

  const resetProgress = useCallback(() => {
    setStats({});
    setBookmarks([]);
    setHistory([]);
  }, []);

  const value: Store = {
    ready: hydrated && questions.length > 0,
    loadError,
    questions,
    byId,
    stats,
    bookmarks,
    history,
    session,
    selectQuestions,
    startQuiz,
    setAnswer,
    checkAnswer,
    toggleFlag,
    goTo,
    finishQuiz,
    clearSession,
    toggleBookmark,
    resetProgress,
    isCorrect,
  };
  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

export function useApp() {
  const c = useContext(Ctx);
  if (!c) throw new Error("useApp must be used inside AppProvider");
  return c;
}
