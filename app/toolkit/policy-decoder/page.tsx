// app/toolkit/policy-decoder/page.tsx: "Is this AI use allowed?" with the full decision table under "How we decide".
import type { Metadata } from "next";
import { ToolPage } from "@/components/tools/ToolPage";
import { DecisionTable, PolicyDecoder } from "@/components/tools/PolicyDecoder";

export const metadata: Metadata = { title: "Policy Decoder", description: "Is this AI use allowed in my class? Get Go, Ask first or Stop, with the reason." };

export default function Page() {
  return (
    <ToolPage title="Policy Decoder" lines={["POLICY", "DECODER"]} intro="Pick your teacher's AI policy and what you want to do. Get Go, Ask first or Stop, the reason, and a message you can send if you need to ask.">
      <PolicyDecoder />
      <section className="mt-14" aria-labelledby="how-h">
        <h2 id="how-h" className="text-3xl">How we decide</h2>
        <p className="mt-2 max-w-[66ch] text-lg">The decoder is a plain decision table, not AI, so you can see every answer. When a policy is unclear, it always picks the safer answer (Ask first). Your teacher&apos;s actual rule always wins over this table.</p>
        <div className="mt-6"><DecisionTable /></div>
      </section>
    </ToolPage>
  );
}
