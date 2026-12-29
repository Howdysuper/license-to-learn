// app/garage/page.tsx: the Garage, the progress dashboard (theme requirement: visually track module completion).
import type { Metadata } from "next";
import { GarageView } from "@/components/gamification/GarageView";

export const metadata: Metadata = { title: "My progress", description: "Your miles, license stage, route map, badges and reviews. Use a guest save or sign in to sync across devices." };

export default function GaragePage() {
  return <GarageView />;
}
