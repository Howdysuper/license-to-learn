// app/road-test/page.tsx: the Road Test: the mastery check that unlocks the Full AI License.
import type { Metadata } from "next";
import { PageHead } from "@/components/site/PageHead";
import { RoadTest } from "@/components/gamification/RoadTest";
import { Sign } from "@/components/signs/Sign";

export const metadata: Metadata = { title: "Road Test", description: "20 mixed scenario questions across all three modules. Score 80% to pass the written half of the AI license test." };

export default function RoadTestPage() {
  return (
    <>
      <PageHead scene="road-test" crumbs={[{ href: "/", label: "Home" }, { label: "Road Test" }]} sign={<Sign shape="pennant" lines={["ROAD", "TEST"]} size={150} />} title="The Road Test" lead="Real situations from school, mixed across all three modules. Mixing topics on purpose makes this a better test of what you can actually do." />
      <div className="container-road py-10"><div className="max-w-4xl"><RoadTest /></div></div>
    </>
  );
}
