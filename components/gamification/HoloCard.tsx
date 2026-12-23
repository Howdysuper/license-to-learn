"use client";
// components/gamification/HoloCard.tsx: tilts a license toward your pointer, with foil that shifts like the security print on a
// real one. The tilt eases toward the pointer every frame, so it glides, and it stops working when nothing is moving.
import { useEffect, useRef } from "react";
import { prefersStill } from "@/components/road/Road";
import { cx } from "@/lib/site";

export function HoloCard({ children, strong = false, className }: { children: React.ReactNode; /** A full license has bright foil. */ strong?: boolean; className?: string }) {
  const card = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const el = card.current!;
    if (prefersStill()) return;
    let x = 0, y = 0, on = 0, toX = 0, toY = 0, toOn = 0, id = 0;
    const paint = () => {
      x += (toX - x) * 0.13; y += (toY - y) * 0.13; on += (toOn - on) * 0.1;
      el.style.setProperty("--ry", `${(x * 13).toFixed(2)}deg`);
      el.style.setProperty("--rx", `${(-y * 11).toFixed(2)}deg`);
      el.style.setProperty("--gx", `${(50 + x * 50).toFixed(1)}%`);
      el.style.setProperty("--gy", `${(50 + y * 50).toFixed(1)}%`);
      el.style.setProperty("--on", on.toFixed(3));
      id = Math.abs(toX - x) + Math.abs(toY - y) + Math.abs(toOn - on) > 0.002 ? requestAnimationFrame(paint) : 0;
    };
    const wake = () => { if (!id) id = requestAnimationFrame(paint); };
    const move = (e: PointerEvent) => {
      const r = el.getBoundingClientRect();
      toX = Math.max(-1, Math.min(1, ((e.clientX - r.left) / r.width) * 2 - 1));
      toY = Math.max(-1, Math.min(1, ((e.clientY - r.top) / r.height) * 2 - 1));
      toOn = 1;
      wake();
    };
    const leave = () => { toX = toY = toOn = 0; wake(); };
    el.addEventListener("pointermove", move);
    el.addEventListener("pointerleave", leave);
    return () => { cancelAnimationFrame(id); el.removeEventListener("pointermove", move); el.removeEventListener("pointerleave", leave); };
  }, []);
  return (
    <div ref={card} className={cx("holo max-w-[32.5rem]", strong && "holo-strong", className)}>
      <div className="holo-tilt">
        {children}
        <div aria-hidden className="holo-foil no-print" />
        <div aria-hidden className="holo-glare no-print" />
      </div>
    </div>
  );
}
