// app/test-track/[lab]/page.tsx: one page per Test Track lab, pre-rendered; the lab itself loads in the browser.
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { LABS } from "@/content/catalog";
import { LabRouter } from "@/components/labs/LabRouter";
import { PageHead } from "@/components/site/PageHead";

export const dynamicParams = false;
export function generateStaticParams() {
  return LABS.map((l) => ({ lab: l.id }));
}
export async function generateMetadata({ params }: { params: Promise<{ lab: string }> }): Promise<Metadata> {
  const { lab } = await params;
  const l = LABS.find((x) => x.id === lab);
  return l ? { title: `${l.code} ${l.title}`, description: `${l.goal}. Runs entirely in your browser.` } : {};
}

export default async function LabPage({ params }: { params: Promise<{ lab: string }> }) {
  const { lab } = await params;
  const l = LABS.find((x) => x.id === lab);
  if (!l) notFound();
  return (
    <>
      <PageHead scene="test-track" small crumbs={[{ href: "/", label: "Home" }, { href: "/test-track/", label: "Test Track" }, { label: `${l.code} ${l.title}` }]} over={`Test Track lab ${l.code.slice(1)}`} title={l.title} lead={`Goal: ${l.goal}.`} />
      <LabRouter id={l.id} />
    </>
  );
}
