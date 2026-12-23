// content/policy.ts: the Policy Decoder decision table (playbook appendix A1).
// Rows are what the student wants to do; columns are the teacher's policy. Shown in full under "How we decide".

export type PolicyId = "no-ai" | "ideas" | "disclose" | "allowed";
export type Verdict = "GO" | "ASK" | "STOP";
export type Cell = { verdict: Verdict; note: string };

export const POLICIES: { id: PolicyId; label: string; plain: string }[] = [
  { id: "no-ai", label: "No AI", plain: "The assignment is practice of a skill you build yourself." },
  { id: "ideas", label: "AI for ideas only", plain: "Brainstorming and studying are OK; the work you hand in is yours alone." },
  { id: "disclose", label: "AI with disclosure", plain: "You may use AI if you say exactly how." },
  { id: "allowed", label: "AI allowed", plain: "Use AI freely; you're still responsible for accuracy." },
];

export type Task = { id: string; label: string; cells: Record<PolicyId, Cell> };

const c = (verdict: Verdict, note: string): Cell => ({ verdict, note });

export const TASKS: Task[] = [
  { id: "brainstorm", label: "Brainstorm topics", cells: { "no-ai": c("STOP", "Even ideas count as AI help in a No AI class."), ideas: c("GO", "This is exactly what \"ideas only\" allows."), disclose: c("GO", "Allowed; add a line saying you brainstormed with AI."), allowed: c("GO", "Go ahead; choosing the idea is still your job.") } },
  { id: "outline", label: "Make an outline", cells: { "no-ai": c("STOP", "Structuring the work is part of the assignment."), ideas: c("ASK", "An outline is partly the work. Ask first."), disclose: c("GO", "Allowed; disclose that AI helped outline."), allowed: c("GO", "Allowed; make sure the final structure is your choice.") } },
  { id: "quiz", label: "Quiz me on my notes", cells: { "no-ai": c("ASK", "This is studying, not graded work, but ask if the policy covers studying."), ideas: c("GO", "Studying with AI fits \"ideas only.\""), disclose: c("GO", "Studying isn't graded work; no disclosure needed unless asked."), allowed: c("GO", "Great use: it's retrieval practice.") } },
  { id: "explain", label: "Explain a concept I don't get", cells: { "no-ai": c("ASK", "Learning a concept is usually fine; check whether \"no AI\" includes studying."), ideas: c("GO", "Understanding concepts is allowed."), disclose: c("GO", "Allowed; verify the explanation against class materials."), allowed: c("GO", "Allowed; verify it against class materials.") } },
  { id: "grammar", label: "Check grammar of my draft", cells: { "no-ai": c("ASK", "Some teachers count grammar help as AI use. Ask."), ideas: c("ASK", "Editing your draft goes beyond ideas. Ask."), disclose: c("GO", "Allowed; disclose grammar checking."), allowed: c("GO", "Allowed; keep your own voice.") } },
  { id: "feedback", label: "Give feedback on my draft (no rewriting)", cells: { "no-ai": c("STOP", "AI feedback on graded work isn't allowed here."), ideas: c("ASK", "Feedback on your draft goes beyond ideas. Ask."), disclose: c("GO", "Allowed; disclose that you got AI feedback."), allowed: c("GO", "Allowed; you decide which feedback to use.") } },
  { id: "paragraph", label: "Write a paragraph for me", cells: { "no-ai": c("STOP", "The writing must be yours."), ideas: c("STOP", "Writing is not an idea; it's the work."), disclose: c("ASK", "Ask first, and if allowed, disclose exactly which words came from AI."), allowed: c("GO", "Allowed, but disclose it and make sure you can explain every line.") } },
  { id: "math", label: "Solve my math homework", cells: { "no-ai": c("STOP", "The practice is the point."), ideas: c("STOP", "Answers aren't ideas."), disclose: c("ASK", "Ask first, and show your own work for every step."), allowed: c("GO", "Allowed, but check every step; chatbots slip on arithmetic.") } },
  { id: "translate", label: "Translate a source", cells: { "no-ai": c("ASK", "Translation help may be allowed for research. Ask."), ideas: c("ASK", "Ask first; note any machine translation."), disclose: c("GO", "Allowed; disclose machine translation."), allowed: c("GO", "Allowed; check important passages with a person.") } },
  { id: "sources", label: "Find sources", cells: { "no-ai": c("ASK", "Use library databases; ask before using AI search."), ideas: c("GO", "Allowed, but verify every source actually exists."), disclose: c("GO", "Allowed; verify every source exists."), allowed: c("GO", "Allowed; verify every source exists.") } },
  { id: "image", label: "Make an image for a project", cells: { "no-ai": c("STOP", "AI-made images count as AI use."), ideas: c("ASK", "An image is part of the product. Ask."), disclose: c("GO", "Allowed; label it as AI-made."), allowed: c("GO", "Allowed; label it as AI-made.") } },
  { id: "summarize", label: "Summarize a reading I was assigned", cells: { "no-ai": c("STOP", "Reading is the learning."), ideas: c("STOP", "Reading is the learning; a summary skips it."), disclose: c("ASK", "Ask first; reading it yourself is usually the point."), allowed: c("GO", "OK after you've read it yourself, as a check.") } },
];

export function decide(policy: PolicyId, taskId: string): Cell | null {
  const t = TASKS.find((x) => x.id === taskId);
  return t ? t.cells[policy] : null;
}

export const ASK_MESSAGE = (task: string) =>
  `Hi, for this assignment, may I use AI to ${task.toLowerCase()}? I'll note exactly how I used it.`;
