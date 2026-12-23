// lib/tools/citation.ts: formats citations for AI output (APA 7 and MLA 9) and writes disclosure statements.
// Follows the APA Style blog "How to cite ChatGPT" and the MLA Style Center guidance on generative AI.

export type CitationInput = {
  tool: string; // ChatGPT
  company: string; // OpenAI
  version: string; // GPT-5
  date: string; // YYYY-MM-DD, the day you used it
  prompt: string; // what you asked
  url: string; // https://chatgpt.com
};

const MLA_MONTHS = ["Jan.", "Feb.", "Mar.", "Apr.", "May", "June", "July", "Aug.", "Sept.", "Oct.", "Nov.", "Dec."];
const FULL_MONTHS = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];

function parts(date: string) {
  const [y, m, d] = date.split("-").map(Number);
  return { y, m, d };
}

const stripProtocol = (url: string) => url.replace(/^https?:\/\//, "").replace(/\/$/, "");
const ensureProtocol = (url: string) => (/^https?:\/\//.test(url) ? url : `https://${url}`);
const clean = (s: string) => s.trim().replace(/\s+/g, " ");

export function apa(c: CitationInput): string {
  const { y } = parts(c.date);
  return `${clean(c.company)}. (${y}). ${clean(c.tool)} (${clean(c.version)} version) [Large language model]. ${ensureProtocol(clean(c.url))}`;
}

export function apaInText(c: CitationInput): string {
  return `(${clean(c.company)}, ${parts(c.date).y})`;
}

export function mla(c: CitationInput): string {
  const { y, m, d } = parts(c.date);
  const prompt = clean(c.prompt).replace(/[.?!]+$/, "");
  return `"${prompt}" prompt. ${clean(c.tool)}, ${clean(c.version)} version, ${clean(c.company)}, ${d} ${MLA_MONTHS[m - 1]} ${y}, ${stripProtocol(clean(c.url))}.`;
}

export function mlaInText(c: CitationInput): string {
  const words = clean(c.prompt).replace(/[.?!]+$/, "").split(" ").slice(0, 4).join(" ");
  return `("${words}")`;
}

export function disclosure(c: Pick<CitationInput, "tool" | "company" | "date">, uses: string[], ownWork: string): string {
  const { y, m, d } = parts(c.date);
  const list = uses.length <= 1 ? uses.join("") : `${uses.slice(0, -1).join(", ")} and ${uses[uses.length - 1]}`;
  return `I used ${clean(c.tool)} (${clean(c.company)}) on ${FULL_MONTHS[m - 1]} ${d}, ${y} to ${list || "help with this assignment"}. ${clean(ownWork) || "All writing and final decisions are my own."}`;
}

export const TOOL_PRESETS = [
  { tool: "ChatGPT", company: "OpenAI", url: "https://chatgpt.com" },
  { tool: "Claude", company: "Anthropic", url: "https://claude.ai" },
  { tool: "Gemini", company: "Google", url: "https://gemini.google.com" },
  { tool: "Copilot", company: "Microsoft", url: "https://copilot.microsoft.com" },
];
