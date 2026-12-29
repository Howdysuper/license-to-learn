import { create } from "zustand";
import { useProgress } from "./store";
import { emptyProgress, parseProgress, type Progress } from "./model";
import { migrate } from "./rules";

type Sync = "guest" | "loading" | "ready" | "saving" | "conflict" | "offline" | "new";
export const useAccount = create<{ state: Sync; email: string; error: string; recovery: boolean }>(() => ({ state: "guest", email: "", error: "", recovery: false }));
const set = useAccount.setState;
let driver = "", version: string | null = null, pending: Progress | undefined, writing = false;
const endpoint = "/.netlify/functions/progress";
export const callbackHash = () => /(?:^#|&)(access_token|recovery_token|confirmation_token|error|error_description)=/.test(location.hash);

async function flush() {
  if (writing || !pending || !driver || useAccount.getState().state === "conflict") return;
  writing = true;
  set({ state: "saving" });
  try {
    const identity = await import("@netlify/identity");
    await identity.refreshSession();
    while (pending) {
      const save: Progress = pending;
      const r = await fetch(endpoint, { method: "PUT", keepalive: true, headers: { "Content-Type": "application/json", "X-Driver": driver },
        body: JSON.stringify({ data: { ...save, driverName: "" }, version }) });
      if (r.status === 409) { set({ state: "conflict" }); return; }
      if (!r.ok) throw Error();
      version = (await r.json()).version;
      if (!version) throw Error();
      if (pending === save) pending = undefined;
    }
    set({ state: "ready" });
  } catch { set({ state: "offline" }); }
  finally { writing = false; }
}

export function startSave(copy: boolean, saved?: Progress) {
  if (!driver || useProgress.getState().cloud) return;
  const store = useProgress.getState();
  const data = saved ?? (copy ? store.mine ?? store.progress : emptyProgress());
  useProgress.setState({ cloud: true, progress: migrate({ ...data, driverName: "" }), mine: null, toasts: [] });
  set({ state: "ready" });
  useProgress.subscribe((now, before) => {
    if (!driver || now.mine || now.progress === before.progress || now.progress === before.mine) return;
    pending = now.progress;
    void flush();
  });
  if (!saved) { pending = useProgress.getState().progress; void flush(); }
  window.addEventListener("online", flush);
  window.addEventListener("beforeunload", (e) => { if (pending) { e.preventDefault(); e.returnValue = true; } });
}

let initial: Promise<void> | undefined;
export function bootAccount() { return initial ??= boot(); }
async function boot() {
  const callback = callbackHash();
  if (!callback && !/(?:^|;\s*)nf_jwt=/.test(document.cookie)) return;
  set({ state: "loading" });
  try {
    const identity = await import("@netlify/identity");
    if (callback && location.pathname !== "/account/") {
      location.replace("/account/" + location.hash);
      return;
    }
    if (callback && /(?:^#|&)access_token=/.test(location.hash) && !sessionStorage.getItem("ltl.google")) throw Error();
    if (callback) sessionStorage.removeItem("ltl.google");
    const result = callback ? await identity.handleAuthCallback() : null;
    const user = result?.user ?? await identity.getUser();
    if (!user) throw Error();
    driver = user.id;
    set({ email: user.email ?? "Signed in", recovery: result?.type === "recovery" });
    await identity.refreshSession();
    const res = await fetch(endpoint, { cache: "no-store", headers: { "X-Driver": user.id } });
    if (!res.ok) throw Error();
    const record = await res.json();
    if (record.data === null) { set({ state: "new" }); return; }
    const data = parseProgress(record.data);
    if (!data || !record.version) throw Error();
    version = record.version;
    startSave(false, data);
  } catch {
    if (callback) history.replaceState(null, "", location.pathname);
    set({ state: "guest", error: driver ? "Could not load your cloud save. Your guest progress is still here. Reload to retry." : "Sign-in expired or the link is invalid. Please sign in again." });
  }
}
export async function signOut() {
  if (writing) return;
  const identity = await import("@netlify/identity");
  await identity.logout();
  window.removeEventListener("online", flush);
  pending = undefined;
  driver = "";
  location.replace("/account/");
}
export const retrySave = () => void flush();
