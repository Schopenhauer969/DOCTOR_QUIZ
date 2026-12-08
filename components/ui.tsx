"use client";
import { motion } from "framer-motion";
import { useId, type ReactNode } from "react";
import { cn } from "@/lib/utils";

export function Segmented<T extends string | number>({
  value,
  onChange,
  options,
  className,
}: {
  value: T;
  onChange: (v: T) => void;
  options: { value: T; label: ReactNode; sub?: string }[];
  className?: string;
}) {
  const id = useId();
  return (
    <div
      className={cn(
        "relative flex w-full gap-1 rounded-2xl border border-line/10 bg-surface/50 p-1 backdrop-blur",
        className
      )}
      role="tablist"
    >
      {options.map((o) => {
        const active = o.value === value;
        return (
          <button
            key={String(o.value)}
            role="tab"
            aria-selected={active}
            onClick={() => onChange(o.value)}
            className={cn(
              "relative z-10 flex-1 rounded-xl px-3 py-2 text-sm font-semibold transition-colors",
              active ? "text-white" : "text-muted hover:text-ink"
            )}
          >
            {active && (
              <motion.span
                layoutId={`seg-${id}`}
                className="absolute inset-0 -z-10 rounded-xl bg-gradient-to-br from-violet-500 to-fuchsia-600 shadow-[0_6px_20px_-8px_rgb(139_92_246/0.9)]"
                transition={{ type: "spring", stiffness: 420, damping: 34 }}
              />
            )}
            <span className="relative">{o.label}</span>
            {o.sub && <span className="relative block text-[10px] font-medium opacity-70">{o.sub}</span>}
          </button>
        );
      })}
    </div>
  );
}

export function Toggle({
  checked,
  onChange,
  label,
  hint,
}: {
  checked: boolean;
  onChange: (v: boolean) => void;
  label: string;
  hint?: string;
}) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      onClick={() => onChange(!checked)}
      className="group flex w-full items-center justify-between gap-4 rounded-2xl border border-line/10 bg-surface/50 px-4 py-3 text-left transition hover:bg-surface/80"
    >
      <span>
        <span className="block text-sm font-semibold">{label}</span>
        {hint && <span className="block text-xs text-muted">{hint}</span>}
      </span>
      <span
        className={cn(
          "relative h-6 w-11 shrink-0 rounded-full transition-colors duration-300",
          checked ? "bg-gradient-to-r from-violet-500 to-fuchsia-500" : "bg-line/20"
        )}
      >
        <motion.span
          className="absolute top-0.5 h-5 w-5 rounded-full bg-white shadow"
          animate={{ left: checked ? 22 : 2 }}
          transition={{ type: "spring", stiffness: 500, damping: 32 }}
        />
      </span>
    </button>
  );
}

export function SectionTitle({ n, title, right }: { n?: number; title: string; right?: ReactNode }) {
  return (
    <div className="mb-3 flex items-center justify-between gap-3">
      <div className="flex items-center gap-2.5">
        {n !== undefined && (
          <span className="grid h-6 w-6 place-items-center rounded-full bg-violet-500/20 text-[11px] font-bold text-violet-300">
            {n}
          </span>
        )}
        <h3 className="text-sm font-semibold tracking-wide">{title}</h3>
      </div>
      {right}
    </div>
  );
}

export function Skeleton({ className }: { className?: string }) {
  return (
    <div className={cn("relative overflow-hidden rounded-2xl bg-line/10", className)}>
      <div className="absolute inset-0 -translate-x-full animate-[shimmer_1.6s_infinite] bg-gradient-to-r from-transparent via-white/10 to-transparent" />
    </div>
  );
}
