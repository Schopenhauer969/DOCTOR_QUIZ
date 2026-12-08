"use client";
import { AnimatePresence, motion } from "framer-motion";
import { useEffect, type ReactNode } from "react";

export default function Modal({
  open,
  onClose,
  children,
  sheet = false,
}: {
  open: boolean;
  onClose: () => void;
  children: ReactNode;
  sheet?: boolean;
}) {
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open, onClose]);
  return (
    <AnimatePresence>
      {open && (
        <motion.div
          className={`fixed inset-0 z-50 flex justify-center bg-black/55 p-4 backdrop-blur-sm ${
            sheet ? "items-end sm:items-center" : "items-center"
          }`}
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={onClose}
        >
          <motion.div
            onClick={(e) => e.stopPropagation()}
            initial={sheet ? { y: 80, opacity: 0 } : { scale: 0.92, opacity: 0, y: 12 }}
            animate={{ y: 0, scale: 1, opacity: 1 }}
            exit={sheet ? { y: 80, opacity: 0 } : { scale: 0.95, opacity: 0 }}
            transition={{ type: "spring", stiffness: 380, damping: 32 }}
            className="glass w-full max-w-md bg-surface p-6 shadow-2xl"
          >
            {children}
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
