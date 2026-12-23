// content/badges.ts: the 24 road-sign badges .
// Badge rules are data, not code: lib/progress/rules.ts checks each "when" against saved progress.
import type { Badge } from "./types";
import { lessonHref, labHref } from "./catalog";

export const BADGES: Badge[] = [
  { id: "learner-ahead", name: "Learner Ahead", shape: "diamond", signText: ["LEARNER", "AHEAD"], when: { lessonDone: "1.1" }, why: "You sorted real tech into rule-based and learned-from-data.", href: lessonHref("1.1") },
  { id: "data-crossing", name: "Data Crossing", shape: "diamond", signText: ["DATA", "XING"], when: { lessonPerfect: "1.2" }, why: "You finished Data is the fuel with every check right on the first try.", href: lessonHref("1.2") },
  { id: "downhill-grade", name: "Downhill Grade", shape: "diamond", signText: ["DOWNHILL", "GRADE"], when: { flag: "gradient-watched" }, why: "You watched gradient descent walk downhill to the best-fit line.", href: lessonHref("1.3") },
  { id: "neural-network-ahead", name: "Neural Network Ahead", shape: "diamond", signText: ["NEURAL NET", "AHEAD"], when: { lessonDone: "1.4" }, why: "You lit up a neural network and saw how tiny dials add up.", href: lessonHref("1.4") },
  { id: "next-token", name: "Next Token 1 Mile", shape: "diamond", signText: ["NEXT TOKEN", "1 MILE"], when: { lessonDone: "1.5" }, why: "You learned that chatbots predict the next word piece; they don't look up facts.", href: lessonHref("1.5") },
  { id: "engine-certified", name: "Engine Certified", shape: "diamond", gold: true, signText: ["ENGINE", "CERTIFIED"], when: { moduleDone: "under-the-hood" }, why: "You finished every Under the Hood lesson and passed the module check.", href: "/modules/under-the-hood/" },
  { id: "think-first", name: "Think First", shape: "rectangle", signText: ["THINK", "FIRST"], when: { flag: "think-first-done" }, why: "You did three full minutes of your own thinking before asking AI.", href: "/toolkit/think-first/" },
  { id: "prompt-exit-1", name: "Prompt Exit 1", shape: "rectangle", signText: ["PROMPT", "EXIT 1"], when: { flag: "prompt-perfect" }, why: "You wrote a prompt that hit all five C.R.A.F.T. parts.", href: labHref("prompt-gym") },
  { id: "study-coach", name: "Study Coach", shape: "rectangle", signText: ["STUDY", "COACH"], when: { flag: "cards-saved", atLeast: 3 }, why: "You saved three learning-safe prompt cards for your own studying.", href: lessonHref("2.3") },
  { id: "fact-check-next-right", name: "Fact-Check Next Right", shape: "rectangle", signText: ["FACT-CHECK", "NEXT RIGHT"], when: { flag: "fakes-found" }, why: "You caught both fabricated citations in the detective round.", href: lessonHref("2.5") },
  { id: "right-tool-lane", name: "Right Tool Lane", shape: "rectangle", signText: ["RIGHT TOOL", "LANE"], when: { flag: "right-tool", atLeast: 7 }, why: "You matched at least 7 of 8 school tasks to the best tool.", href: lessonHref("2.6") },
  { id: "driver-certified", name: "Driver Certified", shape: "rectangle", gold: true, signText: ["DRIVER", "CERTIFIED"], when: { moduleDone: "behind-the-wheel" }, why: "You finished every Behind the Wheel lesson and passed the module check.", href: "/modules/behind-the-wheel/" },
  { id: "stop-and-cite", name: "STOP and Cite", shape: "octagon", signText: ["STOP", "& CITE"], when: { flag: "cite-apa-mla" }, why: "You built a correct APA and a correct MLA citation for AI output.", href: lessonHref("3.2") },
  { id: "yield-to-humans", name: "Yield to Humans", shape: "octagon", signText: ["YIELD", "TO HUMANS"], when: { flag: "policy-scenarios" }, why: "You worked through every class-policy scenario in the decoder.", href: lessonHref("3.1") },
  { id: "privacy-zone", name: "Privacy Zone", shape: "octagon", signText: ["PRIVACY", "ZONE"], when: { flag: "redact-all" }, why: "You found and redacted all the personal data before sending a prompt.", href: lessonHref("3.4") },
  { id: "reality-check", name: "Reality Check", shape: "octagon", signText: ["REALITY", "CHECK"], when: { labGoal: "spot-the-fake" }, why: "You played Real or Rendered and read why clue-spotting has limits.", href: labHref("spot-the-fake") },
  { id: "fair-road", name: "Fair Road", shape: "octagon", signText: ["FAIR", "ROAD"], when: { labGoal: "bias-lab" }, why: "You predicted, tested and explained what really closes an unfair approval gap.", href: labHref("bias-lab") },
  { id: "rules-certified", name: "Rules Certified", shape: "octagon", gold: true, signText: ["RULES", "CERTIFIED"], when: { moduleDone: "rules-of-the-road" }, why: "You finished every Rules of the Road lesson and passed the module check.", href: "/modules/rules-of-the-road/" },
  { id: "route-80", name: "Route 80", shape: "shield", signText: ["ROUTE", "80"], when: { labGoal: "teach-a-machine" }, why: "Your own image model reached 80% accuracy on the test set.", href: labHref("teach-a-machine") },
  { id: "detour-ahead", name: "Detour Ahead", shape: "shield", signText: ["DETOUR", "AHEAD"], when: { labGoal: "break-the-model" }, why: "You changed three drawings the model could read until it failed.", href: labHref("break-the-model") },
  { id: "test-track-regular", name: "Test Track Regular", shape: "shield", signText: ["TEST TRACK", "4"], when: { labsDone: 4 }, why: "You completed four Test Track labs.", href: "/test-track/" },
  { id: "every-exit", name: "Every Exit", shape: "shield", gold: true, signText: ["EVERY", "EXIT"], when: { labsDone: 6 }, why: "You completed all six Test Track labs.", href: "/test-track/" },
  { id: "week-on-the-road", name: "Week on the Road", shape: "pennant", signText: ["7 DAY", "DRIVE"], when: { streak: 7 }, why: "You studied seven days in a row (a rest day still counts).", href: "/garage/" },
  { id: "licensed", name: "Road Ready", shape: "pennant", gold: true, signText: ["ROAD", "READY"], when: { roadTestPass: true }, why: "You passed the Road Test with 80% or more after finishing all 18 lessons.", href: "/road-test/" },
];

export const badgeById = (id: string) => BADGES.find((b) => b.id === id);
