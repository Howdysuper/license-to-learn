// app/license/page.tsx: your AI License card: printable and downloadable, generated on this device.
import type { Metadata } from "next";
import { PageHead } from "@/components/site/PageHead";
import { LicenseView } from "@/components/gamification/LicenseView";

export const metadata: Metadata = { title: "AI License", description: "Your printable AI license: stage, miles, badges, Road Test score and endorsements." };

export default function LicensePage() {
  return (
    <>
      <PageHead scene="license" className="no-print" crumbs={[{ href: "/", label: "Home" }, { href: "/garage/", label: "My progress" }, { label: "AI License" }]} title="Your AI License" lead="Earned by learning, not by clicking. The card updates as you move from Student Driver to a Full AI License." />
      <div className="container-road py-10"><LicenseView /></div>
    </>
  );
}
