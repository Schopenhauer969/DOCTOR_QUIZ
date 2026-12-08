"use client";
import { motion } from "framer-motion";
import { useMemo } from "react";

const COLORS = ["#8b5cf6", "#d946ef", "#2dd4bf", "#fbbf24", "#34d399", "#60a5fa"];

export default function Confetti({ count = 46 }: { count?: number }) {
  const bits = useMemo(
    () =>
      Array.from({ length: count }, (_, i) => ({
        id: i,
        x: Math.random() * 100,
        delay: Math.random() * 0.5,
        dur: 2.2 + Math.random() * 1.8,
        rot: (Math.random() - 0.5) * 720,
        drift: (Math.random() - 0.5) * 160,
        size: 6 + Math.random() * 7,
        color: COLORS[i % COLORS.length],
        round: Math.random() > 0.55,
      })),
    [count]
  );
  return (
    <div aria-hidden className="pointer-events-none fixed inset-0 z-40 overflow-hidden">
      {bits.map((b) => (
        <motion.span
          key={b.id}
          initial={{ y: -30, x: 0, opacity: 1, rotate: 0 }}
          animate={{ y: "105vh", x: b.drift, opacity: [1, 1, 0], rotate: b.rot }}
          transition={{ duration: b.dur, delay: b.delay, ease: "easeIn" }}
          style={{
            left: `${b.x}%`,
            width: b.size,
            height: b.round ? b.size : b.size * 0.5,
            background: b.color,
            borderRadius: b.round ? 999 : 2,
          }}
          className="absolute top-0"
        />
      ))}
    </div>
  );
}
