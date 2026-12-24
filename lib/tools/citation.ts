// lib/tools/citation.ts: formats citations for AI output (APA 7 and MLA 9) and writes disclosure statements.
// Follows the APA Style blog's September 2025 formats for generative AI and the MLA Style Center's August 2025 update.

export type CitationInput = {
  tool: string; // ChatGPT
  company: string; // OpenAI
  version: string; // GPT-5
  date: string; // YYYY-MM-DD, the day you used it
  prompt: string; // what you asked
  url: string; // https://chatgpt.com
  chatTitle: string; // the title shown in the tool's chat list
  shareUrl: string; // the chat's share link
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

/** APA 7 reference for one chat, when you quote or paraphrase it. */
export function apaChat(c: CitationInput): string {
  const { y, m, d } = parts(c.date);
  const link = clean(c.shareUrl) ? ensureProtocol(clean(c.shareUrl)) : "[paste the chat's share link]";
  return `${clean(c.company)}. (${y}, ${FULL_MONTHS[m - 1]} ${d}). ${clean(c.chatTitle) || "[title of the chat]"} [Generative AI chat]. ${clean(c.tool)}. ${link}`;
}

/** APA 7 reference for a tool in general, when no single chat is quoted. */
export function apaTool(c: CitationInput): string {
  return `${clean(c.company)}. (${parts(c.date).y}). ${clean(c.tool)} [Large language model]. ${ensureProtocol(clean(c.url))}`;
}

export function apaInText(c: CitationInput): string {
  return `(${clean(c.company)}, ${parts(c.date).y})`;
}

/** MLA 9 works-cited entry. MLA prefers the chat's share link, and accepts the tool's address if there is none. */
export function mla(c: CitationInput): string {
  const { y, m, d } = parts(c.date);
  const prompt = clean(c.prompt).replace(/[.?!]+$/, "");
  return `"${prompt}" prompt. ${clean(c.tool)}, model ${clean(c.version)}, ${clean(c.company)}, ${d} ${MLA_MONTHS[m - 1]} ${y}, ${stripProtocol(clean(c.shareUrl) || clean(c.url))}.`;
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
