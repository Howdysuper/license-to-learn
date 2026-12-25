// build-reflection.mjs
// What it does: puts the team's answers (docs/team-answers.md) into the Resources and AI Reflection, and prints the PDF.
// Why it exists: the reflection must be finished by the team. While an answer or the team ID is missing, the PDF says DRAFT and this script says what to do.
// Run it with: node scripts/build-reflection.mjs   (needs Chrome or Edge)
import { execFileSync } from "node:child_process";
import { existsSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { resolve } from "node:path";
import { pathToFileURL } from "node:url";

const SOURCE = "docs/pdf-src/resources-and-ai-reflection.html";
const FILLED = "docs/pdf-src/.filled.html"; // next to the source, so style.css is found
const PDF = "public/pdf/resources-and-ai-reflection.pdf";
const MOST_PAGES = 4; // the TSA limit
const FEWEST_WORDS = 12; // shorter than this is not an answer yet

const BROWSERS = [
  "C:/Program Files/Google/Chrome/Application/chrome.exe",
  "C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe",
  "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome",
  "/usr/bin/google-chrome",
];

/** Reads "## id", then "### question", then the answer, for each question in the file. */
function readAnswers(text) {
  const answers = new Map();
  for (const part of text.split(/^## /m).slice(1)) {
    const [id, ...rest] = part.trim().split("\n");
    const question = rest.find((line) => line.startsWith("### "))?.slice(4) ?? id;
    const answer = rest.filter((line) => !line.startsWith("### ")).join("\n").trim();
    answers.set(id.trim(), { question, answer });
  }
  return answers;
}

const words = (text) => text.split(/\s+/).filter(Boolean).length;
const safe = (text) => text.replaceAll("&", "&amp;").replaceAll("<", "&lt;").replaceAll(">", "&gt;");

const answers = readAnswers(readFileSync("docs/team-answers.md", "utf8").replaceAll("\r\n", "\n"));
const teamId = readFileSync("lib/site.ts", "utf8").match(/teamId: "([^"]+)"/)[1];
const missing = [...answers].filter(([, a]) => words(a.answer) < FEWEST_WORDS).map(([, a]) => a.question);
if (/pending/i.test(teamId)) missing.push("The team ID, in lib/site.ts");

let html = readFileSync(SOURCE, "utf8").replace("{{teamId}}", safe(teamId));
if (missing.length === 0) html = html.replace(/<div class="draft" data-note>[\s\S]*?<\/div>/, "");
// Each box in the page names the questions that belong in it: <div class="draft" data-ask="decide explain">.
html = html.replace(/<div class="draft" data-ask="([^"]+)"><\/div>/g, (_, ids) =>
  ids.split(" ").map((id) => {
    const { question, answer } = answers.get(id);
    if (words(answer) < FEWEST_WORDS) return `<div class="draft">TEAM: ${safe(question)}</div>`;
    return answer.split(/\n\s*\n/).map((p) => `<p>${safe(p)}</p>`).join("");
  }).join(""),
);

const browser = BROWSERS.find((path) => existsSync(path));
if (!browser) throw new Error("Chrome or Edge was not found. Add its path to BROWSERS.");
writeFileSync(FILLED, html);
execFileSync(browser, ["--headless=new", "--disable-gpu", "--no-pdf-header-footer", `--print-to-pdf=${resolve(PDF)}`, pathToFileURL(resolve(FILLED)).href], { stdio: "ignore" });
rmSync(FILLED);

const pages = readFileSync(PDF, "latin1").match(/\/Type\s*\/Page\b(?!s)/g)?.length ?? 0;
console.log(`${PDF}: ${pages} pages.`);
if (pages > MOST_PAGES) console.log(`Too long: TSA allows ${MOST_PAGES} pages. Shorten some answers.`);
if (missing.length > 0) console.log(`Still a DRAFT. ${missing.length} things are missing:\n- ${missing.join("\n- ")}`);
else console.log("Finished. Read it once more, then copy the answers onto the official form if your advisor asks for it.");
