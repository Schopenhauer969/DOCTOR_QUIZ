"use client";
import { cn } from "@/lib/utils";
import type { Question, Session } from "@/lib/types";
import { setsEqual } from "@/lib/utils";

export default function Navigator({
  session,
  byId,
  onGo,
  size = "md",
}: {
  session: Session;
  byId: Map<string, Question>;
  onGo: (i: number) => void;
  size?: "sm" | "md";
}) {
  const practice = session.config.mode === "practice";
  return (
    <div className={cn("grid gap-1.5", size === "sm" ? "grid-cols-6" : "grid-cols-5 sm:grid-cols-6 lg:grid-cols-5")}>
      {session.ids.map((id, i) => {
        const answered = !!session.answers[id]?.length;
        const flagged = session.flags[id];
        const q = byId.get(id);
        let tone = "border-line/10 bg-surface/40 text-muted hover:text-ink";
        if (answered) tone = "border-violet-400/40 bg-violet-500/20 text-violet-200";
        if (practice && session.checked[id] && q) {
          tone = setsEqual(session.answers[id], q.answer)
            ? "border-good/50 bg-good/20 text-good"
            : "border-bad/50 bg-bad/20 text-bad";
        }
        const current = i === session.index;
        return (
          <button
            key={id}
            onClick={() => onGo(i)}
            aria-label={`Go to question ${i + 1}`}
            className={cn(
              "relative grid aspect-square place-items-center rounded-xl border text-xs font-semibold tabular-nums transition",
              tone,
              current && "ring-2 ring-violet-400 ring-offset-2 ring-offset-bg"
            )}
          >
            {i + 1}
            {flagged && <span className="absolute -right-0.5 -top-0.5 h-2.5 w-2.5 rounded-full bg-amber-400 ring-2 ring-bg" />}
          </button>
        );
      })}
    </div>
  );
}
