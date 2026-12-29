// app/accessibility/page.tsx: accessibility statement: our WCAG 2.2 AA target, what we built in, and known limits.
import type { Metadata } from "next";
import { PageHead } from "@/components/site/PageHead";

export const metadata: Metadata = { title: "Accessibility", description: "License to Learn targets WCAG 2.2 Level AA. What we built in and the known limitations." };

export default function AccessibilityPage() {
  return (
    <>
    <PageHead scene="toolkit" crumbs={[{ href: "/", label: "Home" }, { label: "Accessibility" }]} title="Accessibility" lead="Our target is WCAG 2.2 Level AA. Driver&apos;s ed should be for every student." />
    <div className="container-road py-10">
      <div className="grid gap-10 lg:grid-cols-2">
        <section aria-labelledby="built-h">
          <h2 id="built-h" className="text-3xl">What we built in</h2>
          <ul className="prose-road mt-4 list-disc text-lg">
            <li>A &ldquo;Skip to main content&rdquo; link is the first thing you reach with Tab.</li>
            <li>Every control works with a keyboard and shows a visible focus ring. Drag-and-drop activities also have buttons.</li>
            <li>Text contrast of at least 4.5:1; yellow is never used for text on light backgrounds.</li>
            <li>Touch targets of at least 24 by 24 pixels (most are 44).</li>
            <li>Rewards, lab results and quiz feedback are announced to screen readers.</li>
            <li>Charts and road signs have text equivalents.</li>
            <li>Settings (the gear button in the header): reduce motion, a dyslexia-friendly font (Atkinson Hyperlegible) and larger text.</li>
            <li>Lessons have a Listen button that reads the page aloud with your browser&apos;s built-in voice.</li>
            <li>The road starts still if your device requests reduced motion. Enable driving opts into motion for this site only. Pause driving stops the trip, and Reduce motion in settings takes priority.</li>
            <li>Everything the 3D shows is also on the page as text and real buttons, so nothing is lost without it.</li>
          </ul>
        </section>
        <section aria-labelledby="limits-h">
          <h2 id="limits-h" className="text-3xl">Known limitations</h2>
          <ul className="prose-road mt-4 list-disc text-lg">
            <li>Lab L2 asks you to draw a digit with a mouse, finger or stylus. Without a pointer you can use the printed digits and place dots with buttons.</li>
            <li>The optional webcam in Lab L1 needs camera permission; the built-in sample images work without it.</li>
            <li>Read-aloud depends on your browser&apos;s speech voices.</li>
          </ul>
          <h2 className="mt-10 text-3xl">How we check</h2>
          <p className="mt-3 text-lg">We run automated accessibility checks on every page template. Manual keyboard passes and screen-reader tests with NVDA (Windows) and VoiceOver (iPad) are planned before submission. Found a barrier? Tell the team through your teacher or TSA advisor, and we&apos;ll fix it.</p>
        </section>
      </div>
    </div>
    </>
  );
}
