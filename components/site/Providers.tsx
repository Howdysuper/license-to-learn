"use client";
// components/site/Providers.tsx: loads saved progress once, applies reading settings,
// remembers the last lesson or lab for "Continue where you left off", and renders reward toasts.
import { useEffect } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useProgress } from "@/lib/progress/store";
import { bootAccount, useAccount } from "@/lib/progress/account";
import { useStored } from "@/lib/useStored";
import { touring, useTour } from "@/components/guide/ride";
import { Toasts } from "./Toasts";

export function Providers({ children }: { children: React.ReactNode }) {
  const hydrate = useProgress((s) => s.hydrate);
  const hydrated = useProgress((s) => s.hydrated);
  const settings = useProgress((s) => s.progress.settings);
  const update = useProgress((s) => s.update);
  const pathname = usePathname();

  const [motion] = useStored("ltl.driving");
  const cloud = useProgress((s) => s.cloud);
  const status = useAccount((s) => s.state);
  useEffect(() => { hydrate(); void bootAccount(); }, [hydrate]);

  useEffect(() => {
    const html = document.documentElement;
    html.dataset.driveMotion = motion;
    html.dataset.reduceMotion = String(settings.reduceMotion);
    html.dataset.dyslexia = String(settings.dyslexiaFont);
    html.dataset.textScale = String(settings.textScale);
  }, [settings, motion]);

  // remember the last lesson, elective or lab visited
  useEffect(() => {
    if (touring() || useTour.getState().active) return;
    const account = useAccount.getState();
    if (!hydrated || !pathname || (!cloud && (account.state !== "guest" || account.email))) return;
    const isLesson = /^\/modules\/[^/]+\/[^/]+\/?$/.test(pathname) || /^\/electives\/[^/]+\/?$/.test(pathname);
    const isLab = /^\/test-track\/[^/]+\/?$/.test(pathname);
    if (isLesson || isLab) {
      const title = document.querySelector("h1")?.textContent?.trim() ?? "Your last stop";
      update((p) => ({ ...p, lastVisited: { href: pathname.endsWith("/") ? pathname : pathname + "/", title } }));
    }
  }, [pathname, hydrated, update, cloud]);

  return (
    <>
      {(status === "offline" || status === "conflict" || status === "new") && pathname !== "/account/" && <div role="status" className="bg-yellow p-2 text-center text-ink"><Link href="/account/">{status === "new" ? "Finish setting up your save" : "Cloud save paused. Check your account."}</Link></div>}
      {children}
      <Toasts />
    </>
  );
}
