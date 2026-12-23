"use client";
// components/labs/LabRouter.tsx: loads only the code for the lab being visited (TensorFlow.js stays on the L1 page).
import dynamic from "next/dynamic";

const loading = () => <div className="container-road py-24" aria-busy="true">Loading the lab...</div>;
const LABS: Record<string, React.ComponentType> = {
  "teach-a-machine": dynamic(() => import("./TeachMachine").then((m) => m.TeachMachine), { ssr: false, loading }),
  "break-the-model": dynamic(() => import("./BreakModel").then((m) => m.BreakModel), { ssr: false, loading }),
  "next-word": dynamic(() => import("./NextWordLab").then((m) => m.NextWordLab), { loading }),
  "spot-the-fake": dynamic(() => import("./SpotFake").then((m) => m.SpotFakeLab), { loading }),
  "prompt-gym": dynamic(() => import("./PromptGym").then((m) => m.PromptGym), { loading }),
  "bias-lab": dynamic(() => import("./BiasLab").then((m) => m.BiasLab), { loading }),
};

export function LabRouter({ id }: { id: string }) {
  const L = LABS[id];
  return L ? <L /> : null;
}
