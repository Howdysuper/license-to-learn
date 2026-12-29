"use client";
import Link from "next/link";
import { useState, type FormEvent } from "react";
import { useAccount, retrySave, signOut, startSave } from "@/lib/progress/account";
import { useProgress } from "@/lib/progress/store";

export default function Account() {
  const { state, error, email, recovery } = useAccount();
  const [mode, setMode] = useState<"login" | "signup" | "forgot">("login");
  const [message, tell] = useState("");
  const [busy, wait] = useState(false);
  const miles = useProgress((s) => (s.mine ?? s.progress).miles);
  const title = recovery ? "Set a new password" : email ? "Your driver profile" : mode === "login" ? "Sign in" : mode === "signup" ? "Create an account" : "Reset password";
  async function submit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = new FormData(e.currentTarget);
    const password = String(form.get("password")), address = String(form.get("email")).trim();
    wait(true); tell("");
    try {
      const auth = await import("@netlify/identity");
      if (recovery) {
        await auth.updateUser({ password });
        useAccount.setState({ recovery: false }); tell("Password changed.");
      } else if (mode === "forgot") {
        await auth.requestPasswordRecovery(address);
        tell("If an account matches, check your inbox for a reset link.");
      } else if (mode === "signup") {
        await auth.signup(address, password);
        tell("Check your inbox. Follow the confirmation link to finish signing in.");
      } else {
        await auth.login(address, password);
        location.replace("/account/");
      }
    } catch {
      tell(mode === "login" && !recovery ? "Couldn’t sign in. Check the email, password and confirmation link, or reset your password." : "That didn’t work. Check your details or request a new link and try again.");
    } finally { wait(false); }
  }
  async function google() {
    try {
      const auth = await import("@netlify/identity");
      sessionStorage.setItem("ltl.google", "start");
      auth.oauthLogin("google");
    } catch (e) { if (!(e instanceof Error && e.message.includes("Redirecting"))) tell("Google sign-in couldn’t start. Allow cookies or try email instead."); }
  }
  return <div className="container-road py-10">
    <section className="mx-auto max-w-lg rounded-2xl border-2 border-ink bg-sign-white p-5 sm:p-8">
      <p className="font-display font-extrabold text-green">License to Learn · Optional cloud save</p>
      <h1 className="mt-2 text-3xl">{title}</h1>
      <p role="status" className="mt-3 rounded-lg bg-yellow-tint p-3 empty:hidden">{message || error}</p>
      {state === "loading" ? <p>Checking your save…</p> : email && !recovery ? <div className="mt-4 grid gap-4">
        <p className="break-all">Signed in as <strong>{email}</strong></p>
        {state === "new" ? <>
          <p>There’s no cloud save yet. Only copy the {miles} miles on this browser if they belong to you. Your guest copy stays separate.</p>
          <button className="btn btn-primary" onClick={() => startSave(true)}>Copy my guest progress</button>
          <button className="btn btn-quiet" onClick={() => startSave(false)}>Start a fresh cloud save</button>
        </> : <>
          {state === "ready" && <p role="status" className="rounded-lg bg-green-tint p-3">Saved to your account · {miles} miles</p>}
          {state === "saving" && <p role="status">Saving your progress…</p>}
          {state === "offline" && <><p>Not saved yet. Keep this tab open and reconnect, or export a backup from My progress.</p><button className="btn btn-primary" onClick={retrySave}>Retry save</button></>}
          {state === "conflict" && <p>A newer save exists on another tab or device. Export this tab’s progress first if you need it, then reload to use the newer save.</p>}
          <Link className="btn btn-primary" href="/garage/">My progress</Link>
          {(state === "guest" || state === "conflict") && <button className="btn btn-quiet" onClick={() => location.reload()}>Reload cloud save</button>}
        </>}
        <button className="btn btn-quiet" disabled={state === "saving"} onClick={() => {
          if ((state === "conflict" || state === "offline") && !confirm("Sign out and discard changes not yet saved?")) return;
          void signOut().catch(() => tell("Sign-out failed. Reconnect and try again."));
        }}>Sign out</button>
      </div> : <>
        {!recovery && <p className="mt-3">Use the same account on another device to pick up where you left off. All course features work as a guest.</p>}
        {!recovery && mode !== "forgot" && <>
          <button type="button" className="btn btn-quiet mt-5 w-full" onClick={google}>Continue with Google</button>
          <p className="mt-2 text-center text-sm text-ink-soft">Google will show Netlify Identity as the app.</p>
          <p className="my-4 text-center text-sm font-bold">Or use email</p>
        </>}
        <form onSubmit={submit} className="mt-3 grid gap-4">
          {!recovery && <label className="font-semibold">Email<input className="field mt-1" type="email" name="email" autoComplete="email" required /></label>}
          {(recovery || mode !== "forgot") && <label className="font-semibold">Password{(recovery || mode === "signup") && " (at least 12 characters)"}<input className="field mt-1" type="password" name="password" autoComplete={recovery || mode === "signup" ? "new-password" : "current-password"} minLength={recovery || mode === "signup" ? 12 : 1} required /></label>}
          <button className="btn btn-primary" disabled={busy}>{busy ? "Please wait…" : mode === "forgot" && !recovery ? "Send reset link" : title}</button>
        </form>
        {!recovery && <div className="mt-4 flex flex-wrap justify-between gap-3 font-semibold text-green">
          <button className="min-h-11 underline" onClick={() => { setMode(mode === "login" ? "signup" : "login"); tell(""); }}>{mode === "login" ? "Create account" : "Back to sign in"}</button>
          {mode === "login" && <button className="min-h-11 underline" onClick={() => { setMode("forgot"); tell(""); }}>Forgot password?</button>}
        </div>}
        <Link className="btn btn-quiet mt-4 w-full" href="/garage/">Continue as guest</Link>
      </>}
      <p className="mt-6 border-t border-rule pt-4 text-sm text-ink-soft">Netlify handles your login. Cloud saves include lesson progress, results, badges, miles, your last stop and settings, not your printed name, photos or writing. Sign out on shared devices. Guest progress stays in this browser.</p>
    </section>
  </div>;
}
