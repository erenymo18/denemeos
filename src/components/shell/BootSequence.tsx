"use client";

import { motion, AnimatePresence } from "framer-motion";
import { useEffect, useSyncExternalStore, useState } from "react";

interface BootSequenceProps {
  onDone: () => void;
}

const PHASES = [
  { label: "booting kernel", duration: 500 },
  { label: "loading services", duration: 500 },
  { label: "mounting desktop", duration: 600 },
] as const;

const TOTAL_DURATION = PHASES.reduce((sum, p) => sum + p.duration, 0);

function subscribeReducedMotion(cb: () => void) {
  const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
  mq.addEventListener("change", cb);
  return () => mq.removeEventListener("change", cb);
}
function getReducedMotion() {
  return window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}
function getReducedMotionServer() {
  return false;
}

export function BootSequence({ onDone }: BootSequenceProps) {
  const [phase, setPhase] = useState(0);
  const reducedMotion = useSyncExternalStore(subscribeReducedMotion, getReducedMotion, getReducedMotionServer);

  useEffect(() => {
    if (reducedMotion) {
      const t = window.setTimeout(onDone, 250);
      return () => window.clearTimeout(t);
    }

    let elapsed = 0;
    const timers: number[] = [];

    PHASES.forEach((p, i) => {
      if (i > 0) {
        timers.push(window.setTimeout(() => setPhase(i), elapsed));
      }
      elapsed += p.duration;
    });

    timers.push(window.setTimeout(onDone, TOTAL_DURATION));
    return () => timers.forEach(clearTimeout);
  }, [onDone, reducedMotion]);

  if (reducedMotion) {
    return (
      <motion.div
        initial={{ opacity: 1 }}
        exit={{ opacity: 0, transition: { duration: 0.15 } }}
        style={{
          position: "fixed",
          inset: 0,
          zIndex: 9999,
          background: "var(--bg-void)",
          display: "grid",
          placeItems: "center",
        }}
      />
    );
  }

  return (
    <motion.div
      initial={{ opacity: 1 }}
      exit={{ opacity: 0, transition: { duration: 0.3, ease: [0.16, 1, 0.3, 1] } }}
      style={{
        position: "fixed",
        inset: 0,
        zIndex: 9999,
        background: "var(--bg-void)",
        display: "grid",
        placeItems: "center",
      }}
    >
      <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 20 }}>
        {/* Gradient logo */}
        <motion.div
          initial={{ scale: 0.6, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          transition={{ duration: 0.5, ease: [0.16, 1, 0.3, 1] }}
          style={{
            width: 56,
            height: 56,
            borderRadius: "var(--radius-lg)",
            background: "var(--accent-gradient)",
            boxShadow: "0 0 40px rgba(108, 92, 231, 0.55), 0 0 80px rgba(69, 183, 255, 0.35)",
          }}
        />

        {/* Micro-text phase label */}
        <div style={{ height: 16, position: "relative", width: 200, textAlign: "center" }}>
          <AnimatePresence mode="wait">
            <motion.span
              key={phase}
              initial={{ opacity: 0, y: 4 }}
              animate={{ opacity: 0.6, y: 0 }}
              exit={{ opacity: 0, y: -4 }}
              transition={{ duration: 0.2 }}
              style={{
                position: "absolute",
                inset: 0,
                fontFamily: "var(--font-mono)",
                fontSize: 11,
                letterSpacing: "0.25em",
                color: "var(--text-secondary)",
                textTransform: "uppercase",
              }}
            >
              {PHASES[phase].label}
            </motion.span>
          </AnimatePresence>
        </div>

        {/* Service dots (appear in phase 1+) */}
        <div style={{ display: "flex", gap: 8, height: 8, alignItems: "center" }}>
          {["ui", "agent", "storage"].map((svc, i) => (
            <motion.div
              key={svc}
              initial={{ opacity: 0, scale: 0 }}
              animate={phase >= 1 ? { opacity: 0.7, scale: 1 } : { opacity: 0, scale: 0 }}
              transition={{ delay: i * 0.12, duration: 0.25 }}
              style={{
                width: 5,
                height: 5,
                borderRadius: "50%",
                background: "var(--accent-end)",
              }}
            />
          ))}
        </div>

        {/* Progress line */}
        <motion.div
          initial={{ width: 0 }}
          animate={{ width: 120 }}
          transition={{ duration: TOTAL_DURATION / 1000, ease: "linear" }}
          style={{
            height: 1,
            background: "linear-gradient(90deg, transparent, var(--accent-end), transparent)",
            opacity: 0.7,
          }}
        />
      </div>
    </motion.div>
  );
}
