import type { Mood } from "@/content/dot";
import { Dot } from "./Dot";

export function Bubble({ mood, talking, children, className = "" }: { mood: Mood; talking: boolean; children: React.ReactNode; className?: string }) {
  return <div className={"wendy-scene " + className}>
    <Dot mood={mood} talking={talking} className="wendy-host" />
    <div className="thought"><div className="thought-content">{children}</div></div>
  </div>;
}
