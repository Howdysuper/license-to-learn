"use client";
// components/guide/Speech.tsx: how Wendy talks. Words appear one at a time while her mouth moves. With the sound button on,
// the browser's own voice reads them aloud, and her mouth stops when the voice does.
import { useCallback, useEffect, useState, useSyncExternalStore } from "react";
import { Volume2, VolumeX } from "lucide-react";
import { useStored } from "@/lib/useStored";

const WORD = 42; // milliseconds between words, the same number as .say-word in globals.css
const never = () => () => {};

export function Speech({ text, className }: { text: string; className?: string }) {
  return <p key={text} className={className}>{text.split(" ").map((w, i) => <span key={i} className="say-word inline-block whitespace-pre" style={{ "--i": i } as React.CSSProperties}>{w} </span>)}</p>;
}

/** True while Wendy is saying `text`. `quiet` means her mouth moves but the browser never reads it aloud. */
export function useVoice(text: string, quiet = false) {
  const [talking, setTalking] = useState(false);
  const [sound, setSound] = useStored("ltl.dot-voice");
  const canSpeak = useSyncExternalStore(never, () => "speechSynthesis" in window, () => false);
  const loud = !quiet && canSpeak && sound === "on";
  useEffect(() => {
    const stop = () => setTalking(false);
    const begin = setTimeout(() => setTalking(true), 0);
    let end: ReturnType<typeof setTimeout> | undefined;
    if (loud) {
      window.speechSynthesis.cancel();
      const said = new SpeechSynthesisUtterance(text);
      said.rate = 1.04;
      said.onend = said.onerror = stop;
      window.speechSynthesis.speak(said);
    } else end = setTimeout(stop, text.split(" ").length * WORD + 260);
    return () => { clearTimeout(begin); clearTimeout(end); stop(); if (loud) window.speechSynthesis.cancel(); };
  }, [text, loud]);
  const toggle = useCallback(() => setSound(loud ? "" : "on"), [loud, setSound]);
  return { talking, loud, canSpeak, toggle };
}

export function SoundButton({ voice }: { voice: ReturnType<typeof useVoice> }) {
  if (!voice.canSpeak) return null;
  return (
    <button type="button" onClick={voice.toggle} aria-pressed={voice.loud} aria-label="Read Wendy's words aloud" title={voice.loud ? "Sound on" : "Sound off"} className="grid h-11 w-11 shrink-0 place-items-center rounded-md text-ink-soft hover:bg-paper-2 hover:text-ink">
      {voice.loud ? <Volume2 size={20} aria-hidden /> : <VolumeX size={20} aria-hidden />}
    </button>
  );
}
