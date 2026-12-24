"use client";
// components/gamification/Odometer.tsx: rolling-digit odometer for miles (XP).
// Adapted from "Sliding Number" in Motion Primitives (ibelick, MIT): uses percent offsets instead of
// measuring each digit, draws car-odometer digit wheels, and shows a plain number when motion is reduced.
import { useEffect } from "react";
import { motion, motionValue, useReducedMotion, useSpring, useTransform, type MotionValue } from "motion/react";
import { useProgress } from "@/lib/progress/store";

const SPRING = { stiffness: 280, damping: 18, mass: 0.3 };

function Wheel({ mv, n }: { mv: MotionValue<number>; n: number }) {
  const y = useTransform(mv, (latest) => {
    const place = latest % 10;
    let offset = (10 + n - place) % 10;
    if (offset > 5) offset -= 10;
    return `${offset * 100}%`;
  });
  return (
    <motion.span style={{ y }} className="absolute inset-0 flex items-center justify-center">
      {n}
    </motion.span>
  );
}

function Digit({ value, place }: { value: number; place: number }) {
  const digit = Math.floor(value / place) % 10;
  const mv = useSpring(motionValue(digit), SPRING);
  // A tab in the background draws no frames, so the wheels would stop halfway and show old miles.
  useEffect(() => { if (document.hidden) mv.jump(digit); else mv.set(digit); }, [mv, digit]);
  return (
    <span className="relative inline-block h-[1.25em] w-[0.95em] overflow-hidden rounded-[3px] bg-asphalt text-on-dark">
      {Array.from({ length: 10 }, (_, i) => (
        <Wheel key={i} mv={mv} n={i} />
      ))}
    </span>
  );
}

export function Odometer({ value, digits = 6 }: { value: number; digits?: number }) {
  const osReduce = useReducedMotion();
  const appReduce = useProgress((s) => s.progress.settings.reduceMotion);
  const v = Math.max(0, Math.floor(value));
  const places = Array.from({ length: digits }, (_, i) => Math.pow(10, digits - i - 1));
  return (
    <span className="inline-flex items-center gap-1 rounded-md border-2 border-ink bg-paper-3 p-1.5 font-code text-[clamp(1.8rem,5vw,2.8rem)] font-bold leading-none tabular-nums" role="img" aria-label={`${v.toLocaleString()} miles`}>
      {osReduce || appReduce
        ? String(v).padStart(digits, "0").split("").map((d, i) => (
            <span key={i} className="inline-grid h-[1.25em] w-[0.95em] place-items-center rounded-[3px] bg-asphalt text-on-dark" aria-hidden>{d}</span>
          ))
        : places.map((p) => (
            <span key={p} aria-hidden className="contents">
              <Digit value={v} place={p} />
            </span>
          ))}
      <span className="ml-1 font-display text-[0.45em] font-extrabold text-ink" aria-hidden>mi</span>
    </span>
  );
}
