// lib/labs/ngram.ts: a tiny word-level language model (trigram with backoff) for the Next-Word Engine.
// Same idea as a chatbot (predict the next token from what came before) at toy scale: it counts which word
// followed each pair of words in the corpus, turns counts into probabilities, and samples with a temperature.

export type Prob = { word: string; p: number };
type Table = Map<string, Map<string, number>>;

export type NgramModel = { tri: Table; bi: Table; uni: Map<string, number>; vocab: number };

const tokenize = (s: string) => s.toLowerCase().replace(/[^a-z' .]/g, " ").replace(/\./g, " . ").split(/\s+/).filter(Boolean);

function bump(t: Table, key: string, next: string) {
  let m = t.get(key);
  if (!m) t.set(key, (m = new Map()));
  m.set(next, (m.get(next) ?? 0) + 1);
}

export function buildModel(corpus: string): NgramModel {
  const tri: Table = new Map();
  const bi: Table = new Map();
  const uni = new Map<string, number>();
  for (const line of corpus.split("\n")) {
    const words = ["<s>", "<s>", ...tokenize(line)];
    if (words.length <= 2) continue;
    for (let i = 2; i < words.length; i++) {
      bump(tri, `${words[i - 2]} ${words[i - 1]}`, words[i]);
      bump(bi, words[i - 1], words[i]);
      uni.set(words[i], (uni.get(words[i]) ?? 0) + 1);
    }
  }
  return { tri, bi, uni, vocab: uni.size };
}

/** Probabilities for the next word given everything typed so far (uses the last two words, backing off to one). */
export function nextProbs(model: NgramModel, context: string): { probs: Prob[]; source: "trigram" | "bigram" | "unigram" } {
  const words = ["<s>", "<s>", ...tokenize(context)].filter((w) => w !== ".");
  const a = words[words.length - 2];
  const b = words[words.length - 1];
  let table = model.tri.get(`${a} ${b}`);
  let source: "trigram" | "bigram" | "unigram" = "trigram";
  if (!table) {
    table = model.bi.get(b);
    source = "bigram";
  }
  if (!table) {
    table = model.uni;
    source = "unigram";
  }
  const total = [...table.values()].reduce((s, n) => s + n, 0);
  const probs = [...table.entries()].map(([word, n]) => ({ word, p: n / total })).sort((x, y) => y.p - x.p || x.word.localeCompare(y.word));
  return { probs, source };
}

/** Reshape probabilities with temperature: T < 1 sharpens (safer), T > 1 flattens (riskier). T = 0 means always pick the top word. */
export function applyTemperature(probs: Prob[], t: number): Prob[] {
  if (t <= 0.01) return probs.map((x, i) => ({ word: x.word, p: i === 0 ? 1 : 0 }));
  const w = probs.map((x) => Math.pow(x.p, 1 / t));
  const sum = w.reduce((s, x) => s + x, 0);
  return probs.map((x, i) => ({ word: x.word, p: w[i] / sum }));
}

/** A small seeded random number generator (mulberry32) so a seed always produces the same text. */
export function seeded(seed: number) {
  let s = seed >>> 0;
  return () => {
    s = (s + 0x6d2b79f5) >>> 0;
    let r = Math.imul(s ^ (s >>> 15), 1 | s);
    r = (r + Math.imul(r ^ (r >>> 7), 61 | r)) ^ r;
    return ((r ^ (r >>> 14)) >>> 0) / 4294967296;
  };
}

export function sample(probs: Prob[], rand: () => number): string {
  let x = rand();
  for (const p of probs) {
    x -= p.p;
    if (x <= 0) return p.word;
  }
  return probs[probs.length - 1]?.word ?? ".";
}

/** Generate up to `n` words after the context, stopping at the end of a sentence. */
export function generate(model: NgramModel, context: string, n: number, temperature: number, rand: () => number): string[] {
  const out: string[] = [];
  let ctx = context;
  for (let i = 0; i < n; i++) {
    const { probs } = nextProbs(model, ctx);
    const word = sample(applyTemperature(probs, temperature), rand);
    if (word === ".") break;
    out.push(word);
    ctx += " " + word;
  }
  return out;
}
