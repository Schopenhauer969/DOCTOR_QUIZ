"use client";
import { animate, motion, useMotionValue, useTransform } from "framer-motion";
import { useEffect } from "react";

export default function ScoreRing({ value, size = 190 }: { value: number; size?: number }) {
  const r = (size - 22) / 2;
  const c = 2 * Math.PI * r;
  const mv = useMotionValue(0);
  const dash = useTransform(mv, (v) => c - (v / 100) * c);
  const text = useTransform(mv, (v) => Math.round(v).toString());
  useEffect(() => {
    const ctl = animate(mv, value, { duration: 1.6, ease: [0.22, 1, 0.36, 1] });
    return () => ctl.stop();
  }, [value, mv]);
  const hue = value >= 80 ? "#34d399" : value >= 60 ? "#a78bfa" : value >= 40 ? "#fbbf24" : "#fb7185";
  return (
    <div className="relative grid place-items-center" style={{ width: size, height: size }}>
      <svg width={size} height={size} className="-rotate-90">
        <defs>
          <linearGradient id="ring" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor={hue} />
            <stop offset="100%" stopColor="#d946ef" />
          </linearGradient>
        </defs>
        <circle cx={size / 2} cy={size / 2} r={r} strokeWidth={12} className="fill-none stroke-line/10" />
        <motion.circle
          cx={size / 2}
          cy={size / 2}
          r={r}
          strokeWidth={12}
          strokeLinecap="round"
          stroke="url(#ring)"
          fill="none"
          strokeDasharray={c}
          style={{ strokeDashoffset: dash }}
        />
      </svg>
      <div className="absolute text-center">
        <div className="font-display text-5xl font-semibold tabular-nums">
          <motion.span>{text}</motion.span>
          <span className="text-2xl text-muted">%</span>
        </div>
      </div>
    </div>
  );
}
