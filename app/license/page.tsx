// app/license/page.tsx: your AI License card: printable and downloadable, generated on this device.
import type { Metadata } from "next";
import { Breadcrumb } from "@/components/lesson/Breadcrumb";
import { LicenseView } from "@/components/gamification/LicenseView";

export const metadata: Metadata = { title: "AI License", description: "Your printable AI license: stage, miles, badges, Road Test score and endorsements." };

export default function LicensePage() {
  return (
    <div className="container-road py-10">
      <div className="no-print"><Breadcrumb items={[{ href: "/", label: "Home" }, { href: "/garage/", label: "Garage" }, { label: "AI License" }]} /></div>
      <h1 className="no-print mt-6 text-[clamp(2.8rem,6.5vw,5rem)] font-black">Your AI License</h1>
      <p className="no-print mt-3 max-w-[56ch] text-xl">Earned by learning, not by clicking. The card updates as you move from Student Driver to a Full AI License.</p>
      <div className="mt-10"><LicenseView /></div>
    </div>
  );
}
