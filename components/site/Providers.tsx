"use client";
// components/site/Providers.tsx: loads saved progress once, logs today's "daily drive", applies reading settings,
// remembers the last lesson or lab for "Continue where you left off", and renders reward toasts.
import { useEffect } from "react";
import { usePathname } from "next/navigation";
import { useProgress } from "@/lib/progress/store";
import { Toasts } from "./Toasts";

export function Providers({ children }: { children: React.ReactNode }) {
  const hydrate = useProgress((s) => s.hydrate);
  const hydrated = useProgress((s) => s.hydrated);
  const dispatch = useProgress((s) => s.dispatch);
  const settings = useProgress((s) => s.progress.settings);
  const update = useProgress((s) => s.update);
  const pathname = usePathname();

  useEffect(() => hydrate(), [hydrate]);

  useEffect(() => {
    if (hydrated) dispatch({ type: "visit" });
  }, [hydrated, dispatch]);

  useEffect(() => {
    const html = document.documentElement;
    html.dataset.reduceMotion = String(settings.reduceMotion);
    html.dataset.dyslexia = String(settings.dyslexiaFont);
    html.dataset.textScale = String(settings.textScale);
  }, [settings]);

  // remember the last lesson, elective or lab visited
  useEffect(() => {
    if (!hydrated || !pathname) return;
    const isLesson = /^\/modules\/[^/]+\/[^/]+\/?$/.test(pathname) || /^\/electives\/[^/]+\/?$/.test(pathname);
    const isLab = /^\/test-track\/[^/]+\/?$/.test(pathname);
    if (isLesson || isLab) {
      const title = document.querySelector("h1")?.textContent?.trim() ?? "Your last stop";
      update((p) => ({ ...p, lastVisited: { href: pathname.endsWith("/") ? pathname : pathname + "/", title } }));
    }
  }, [pathname, hydrated, update]);

  return (
    <>
      {children}
      <Toasts />
    </>
  );
}
