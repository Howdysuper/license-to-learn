// app/road-test/page.tsx: the Road Test: the mastery check that unlocks the Full AI License.
import type { Metadata } from "next";
import { Breadcrumb } from "@/components/lesson/Breadcrumb";
import { RoadTest } from "@/components/gamification/RoadTest";
import { Sign } from "@/components/signs/Sign";

export const metadata: Metadata = { title: "Road Test", description: "20 mixed scenario questions across all three modules. Score 80% to pass the written half of the AI license test." };

export default function RoadTestPage() {
  return (
    <div className="container-road py-10">
      <Breadcrumb items={[{ href: "/", label: "Home" }, { label: "Road Test" }]} />
      <header className="mt-6 grid items-center gap-6 md:grid-cols-[auto_minmax(0,1fr)]">
        <Sign shape="pennant" lines={["ROAD", "TEST"]} size={140} />
        <div>
          <h1 className="text-[clamp(2.8rem,6.5vw,5rem)] font-black">The Road Test</h1>
          <p className="mt-3 max-w-[56ch] text-xl">Real situations from school, mixed across all three modules. Mixing topics on purpose makes this a better test of what you can actually do.</p>
        </div>
      </header>
      <div className="mt-10 max-w-4xl"><RoadTest /></div>
    </div>
  );
}
