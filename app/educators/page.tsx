// app/educators/page.tsx: For Educators: three 45-minute lesson plans, a standards map and printable worksheets.
// Built so a teacher can use the site in class with no student accounts.
import type { Metadata } from "next";
import Link from "next/link";
import { Breadcrumb } from "@/components/lesson/Breadcrumb";
import { PrintButton } from "@/components/ui/PrintButton";
import { Inline } from "@/components/ui/Rich";

export const metadata: Metadata = { title: "For educators", description: "Three 45-minute AI literacy lesson plans, a standards map (AILit, UNESCO, ISTE, AI4K12) and printable worksheets. No student accounts." };

const PLANS = [
  {
    module: "Module 1: Under the Hood",
    title: "How does a machine learn?",
    goal: "Students explain training as guess, measure, adjust, and show how wrong labels change a model.",
    rows: [
      ["0-5", "Warm-up: \"Is a calculator AI? Is face unlock?\" Quick show of hands, no answers yet.", "Lesson 1.1 hook"],
      ["5-15", "Pairs complete the rule-based vs learned sort, then discuss the two they disagreed on.", "Lesson 1.1 sort"],
      ["15-25", "Whole class: fit the line by hand, then watch gradient descent. Ask: what is the loss measuring?", "Lesson 1.3"],
      ["25-40", "Lab L1 in pairs: train to 80%, then let the careless helper mislabel one class. Record both accuracies, then fix the labels and test again.", "Lab L1 Teach a Machine"],
      ["40-45", "Exit ticket: lesson check questions; students show the Garage or an export code.", "Lesson check + Garage"],
    ],
    standards: "AILit Engage; UNESCO AI techniques and applications (Understand); AI4K12 Big Ideas 2 and 3",
  },
  {
    module: "Module 2: Behind the Wheel",
    title: "Use AI to learn more, not less",
    goal: "Students adopt the think-first loop and write a learning-safe C.R.A.F.T. prompt.",
    rows: [
      ["0-5", "Warm-up poll: \"Has AI ever made homework easier but learning harder?\" Everyone guesses the exam result, then see what happened.", "Lesson 2.1 exam guess"],
      ["5-15", "Students run the Think-First Timer on a short writing prompt, then compare notes with a partner.", "Toolkit: Think-First Timer"],
      ["15-28", "Lesson 2.2 C.R.A.F.T. individually; teacher circulates.", "Lesson 2.2 + prompt builder"],
      ["28-40", "Prompt Gym in pairs: improve three weak prompts; share the best one.", "Lab L5 Prompt Gym"],
      ["40-45", "Exit ticket: lesson check questions; students show Garage progress or an export code.", "Lesson check + Garage"],
    ],
    standards: "AILit Create and Manage; UNESCO AI techniques and applications (Apply); ISTE 1.3 Knowledge Constructor",
  },
  {
    module: "Module 3: Rules of the Road",
    title: "Fair, honest and safe AI",
    goal: "Students decode a class AI policy, cite AI correctly, and explain how a proxy creates bias.",
    rows: [
      ["0-8", "Policy Decoder: students decode three scenarios for this class's own AI policy.", "Lesson 3.1 + Policy Decoder"],
      ["8-18", "Citation Builder: everyone writes one APA citation and one disclosure statement.", "Lesson 3.2 + Citation Builder"],
      ["18-35", "Bias Garage in pairs: predict whether more data helps, test it, close the gap, then explain why it worked.", "Lab L6 Bias Garage"],
      ["35-42", "Values sliders: draft and edit a one-paragraph school AI policy position.", "Lesson 3.6"],
      ["42-45", "Exit ticket: two Road Test questions from Module 3.", "Module check"],
    ],
    standards: "AILit Engage and Shape; UNESCO Ethics of AI (Apply); ISTE 1.2 Digital Citizen",
  },
];

const MAP = [
  ["1.1-1.3", "Engage", "Understand", "Ideas 1-3: perception, representation, learning", "1.3 Knowledge Constructor"],
  ["1.4-1.6", "Engage, Shape", "Understand", "Ideas 2-5 incl. natural interaction, societal impact", "1.3 Knowledge Constructor"],
  ["2.1-2.4", "Create, Manage", "Apply", "Idea 4: natural interaction", "1.1 Empowered Learner; 1.3"],
  ["2.5-2.6", "Engage, Manage", "Apply", "Idea 5: societal impact", "1.3 Knowledge Constructor"],
  ["3.1-3.2", "Engage, Manage", "Apply", "Idea 5: societal impact", "1.2 Digital Citizen"],
  ["3.3-3.6", "Shape, Engage, Create", "Understand to Create", "Idea 5: societal impact", "1.2 Digital Citizen"],
  ["Labs L1-L6", "Engage, Shape", "Create", "Ideas 1-3", "1.4 Innovative Designer; 1.5 Computational Thinker"],
];

export default function EducatorsPage() {
  return (
    <div className="container-road py-10">
      <div className="no-print"><Breadcrumb items={[{ href: "/", label: "Home" }, { label: "For educators" }]} /></div>
      <h1 className="mt-6 text-[clamp(2.8rem,6.5vw,5rem)] font-black">For educators</h1>
      <p className="mt-3 max-w-[62ch] text-xl">Use License to Learn in class with no accounts, logins or setup. Students keep progress on their own device and can show their Garage or an export code as evidence.</p>

      <section className="mt-12" aria-labelledby="how-h">
        <h2 id="how-h" className="text-3xl">How to use it in class</h2>
        <ul className="prose-road mt-4 max-w-[70ch] list-disc text-lg">
          <li>Each lesson takes 5 to 7 minutes and ends with a 3-question check, so one class period fits a lesson, a lab and discussion.</li>
          <li>Labs run in the browser with nothing to install. The webcam is optional, because every lab has built-in sample data.</li>
          <li>There is no leaderboard and no data collection. If students switch devices, the Garage makes an export code.</li>
          <li>Reading supports: Listen (read-aloud), a dyslexia-friendly font, larger text and reduced motion, all in Settings.</li>
        </ul>
      </section>

      <section className="mt-14" aria-labelledby="plans-h">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h2 id="plans-h" className="text-3xl">Three 45-minute lesson plans</h2>
          <PrintButton label="Print lesson plans and worksheets" />
        </div>
        <div className="mt-6 grid grid-cols-[minmax(0,1fr)] gap-10">
          {PLANS.map((p) => (
            <article key={p.module} className="break-inside-avoid rounded-lg border-2 border-ink bg-sign-white p-5">
              <p className="font-semibold text-ink-soft">{p.module}</p>
              <h3 className="mt-1 text-2xl">{p.title}</h3>
              <p className="mt-2"><strong>Goal:</strong> {p.goal}</p>
              <div className="mt-4 overflow-x-auto" role="region" tabIndex={0} aria-label={`Schedule: ${p.title}`}>
                <table className="w-full border-collapse text-[0.95rem] sm:min-w-[35rem] sm:text-base text-left">
                  <thead><tr className="border-b-2 border-ink"><th scope="col" className="py-2 pr-3">Minutes</th><th scope="col" className="py-2 pr-3">Activity</th><th scope="col" className="py-2">Site feature</th></tr></thead>
                  <tbody>{p.rows.map((r) => <tr key={r[0]} className="border-b border-rule align-top"><td className="py-2 pr-3 font-code">{r[0]}</td><td className="py-2 pr-3">{r[1]}</td><td className="py-2">{r[2]}</td></tr>)}</tbody>
                </table>
              </div>
              <p className="mt-3 text-ink-soft"><strong>Standards:</strong> {p.standards}. <strong>Differentiation:</strong> read-aloud, dyslexia font and text size controls; extension with another Test Track lab.</p>
            </article>
          ))}
        </div>
      </section>

      <section className="mt-14" aria-labelledby="map-h">
        <h2 id="map-h" className="text-3xl">Standards map</h2>
        <p className="mt-2 max-w-[70ch]"><Inline text="Lessons are tagged with the OECD/European Commission AILit domains {{ailit-2026}}, UNESCO student competency levels {{unesco-2024}}, the AI4K12 Five Big Ideas {{ai4k12}} and ISTE Standards for Students {{iste-2016}}." /></p>
        <div className="mt-5 overflow-x-auto rounded-lg border-2 border-ink" role="region" tabIndex={0} aria-label="Standards map table">
          <table className="w-full min-w-[47.5rem] border-collapse text-left">
            <thead className="bg-asphalt text-on-dark"><tr>{["Lessons", "AILit domain", "UNESCO level", "AI4K12", "ISTE"].map((h) => <th key={h} scope="col" className="p-3">{h}</th>)}</tr></thead>
            <tbody>{MAP.map((r) => <tr key={r[0]} className="border-t border-rule bg-sign-white">{r.map((c, i) => (i === 0 ? <th key={i} scope="row" className="p-3 font-semibold">{c}</th> : <td key={i} className="p-3">{c}</td>))}</tr>)}</tbody>
          </table>
        </div>
      </section>

      <section className="print-break mt-14" aria-labelledby="ws-h">
        <h2 id="ws-h" className="text-3xl">Printable worksheets</h2>
        <div className="mt-6 grid grid-cols-[minmax(0,1fr)] gap-6 lg:grid-cols-3">
          {[
            { t: "Worksheet 1: Data detective", q: ["Accuracy with good labels: ____ %. After the careless helper: ____ %. After fixing the labels: ____ %.", "The helper never touched the pictures. Why did the model get worse anyway?", "Name one real system that could learn from wrong labels, and who it might hurt."] },
            { t: "Worksheet 2: My think-first log", q: ["Task I worked on:", "My own ideas before AI (3 minutes):", "The C.R.A.F.T. prompt I used:", "What I kept, changed or rejected from the AI, and why:"] },
            { t: "Worksheet 3: Fair or not?", q: ["My prediction: would adding more Group 2 students close the gap? What happened when I tried it?", "Which feature acted as a proxy? How did you know?", "Gap at start: ____ points. Gap after your fix: ____ points.", "Agreement with the old decisions went down when the gap closed. Was that worth it? Defend your answer."] },
          ].map((w) => (
            <article key={w.t} className="break-inside-avoid rounded-lg border-2 border-dashed border-ink p-5">
              <h3 className="text-xl">{w.t}</h3>
              <ol className="mt-3 grid list-decimal gap-6 pl-5">{w.q.map((q) => <li key={q}>{q}<span className="mt-6 block border-b border-rule-strong" aria-hidden /></li>)}</ol>
            </article>
          ))}
        </div>
      </section>

      <p className="no-print mt-12 text-lg">Questions about the research? Every source is on the <Link href="/references/">References page</Link>.</p>
    </div>
  );
}
