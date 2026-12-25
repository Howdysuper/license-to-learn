// app/garage/page.tsx: the Garage, the progress dashboard (theme requirement: visually track module completion).
import type { Metadata } from "next";
import { GarageView } from "@/components/gamification/GarageView";

export const metadata: Metadata = { title: "My progress", description: "Your miles, license stage, route map, badges and reviews. Saved on this device only." };

export default function GaragePage() {
  return <GarageView />;
}
