// lib/site.ts: site-wide constants. The team is identified only by its TSA team ID (no school or student names).
export const SITE = {
  name: "License to Learn",
  tagline: "AI is a powerful car. Learn to drive it.",
  description: "AI driver's ed for high school: learn how AI works, practice using it to learn more (not less), master the rules of the road, then earn your AI license.",
  teamId: "Team ID pending", // replace with the official TSA team ID before submission
  url: "https://license-to-learn-ai.netlify.app",
  lastChecked: "December 22, 2026",
};

export const NAV = [
  { href: "/modules/", label: "Lessons" },
  { href: "/test-track/", label: "Labs" },
  { href: "/road-test/", label: "Tests" },
  { href: "/toolkit/", label: "Toolkit" },
  { href: "/about/", label: "More" }, // opens a list: see MORE in components/site/Header.tsx
];

export function cx(...parts: (string | false | null | undefined)[]) {
  return parts.filter(Boolean).join(" ");
}
