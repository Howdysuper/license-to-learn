// design/missed-sign/page.ts: plays one moment, the second a missed sign goes by, in one of three ways. It uses the real
// 3D code and the real scoring, with a careless Tuesday. build.mjs turns it into three pages that open by double-clicking.
import { TUESDAY } from "@/content/drive/tuesday";
import { score, type DriveEvent } from "@/lib/drive/engine";
import { createNight, type Miss } from "@/components/road/night";
import { DAWN, FIRST, GAP, LENGTH, SECONDS, frame, tell } from "@/components/road/story";

const night: DriveEvent[] = [{ t: "ask", stop: "writing", id: TUESDAY.writing.options[0].id }, { t: "next" }, { t: "ask", stop: "study", id: TUESDAY.study.options[0].id }, { t: "next" }, { t: "send" }, { t: "next" }, ...TUESDAY.sources.items.map((x): DriveEvent => ({ t: "source", id: x.id, keep: true })), { t: "next" }, { t: "submit" }];
const story = tell(TUESDAY, night, score(TUESDAY, night));
const START = 0, END = ((FIRST + GAP * 0.92) / LENGTH) * DAWN; // from the start until just before the second sign
const by = <T extends HTMLElement>(id: string) => document.getElementById(id) as T;
const scene = await createNight(by<HTMLCanvasElement>("road"), story, document.body.dataset.miss as Miss);
const button = by<HTMLButtonElement>("play");
const show = (t: number) => {
  scene.show(t, false);
  const said = frame(story, t).caption;
  by("caption").textContent = said ? `${said.time}  ${said.text}` : "";
};
show(START);
scene.start();
button.disabled = false;
button.onclick = () => {
  button.hidden = true;
  const from = performance.now();
  const tick = (now: number) => {
    const t = Math.min(END, START + (now - from) / 1000 / SECONDS);
    show(t);
    if (t < END) requestAnimationFrame(tick);
    else by("ask").hidden = false;
  };
  requestAnimationFrame(tick);
};
