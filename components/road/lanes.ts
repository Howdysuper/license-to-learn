// components/road/lanes.ts: turns next-word odds into lanes of road. The road you start on is 100% of the odds, and each
// lane gets exactly its share of the width. No drawing in here, so a test can check that the shares always add up.
import type { Prob } from "@/lib/labs/ngram";

export const TRUNK = 4.6; // metres of road before the fork
export type Lane = { word: string; p: number; width: number; /** Middle of the lane where it leaves the trunk. */ start: number; /** Place from left to right. */ place: number; /** The words sharing the leftover lane. */ rest?: Prob[] };

/** The likeliest lane goes in the middle, the next ones on either side of it. */
const placeOf = (rank: number, n: number) => Math.floor((n - 1) / 2) + (rank % 2 ? Math.ceil(rank / 2) : -rank / 2);

export function toLanes(odds: Prob[], max: number): Lane[] {
  const shown: Pick<Lane, "word" | "p" | "rest">[] = odds.length <= max + 1 ? [...odds] : odds.slice(0, max);
  const rest = odds.slice(shown.length);
  if (rest.length) shown.push({ word: `${rest.length} others`, p: rest.reduce((sum, x) => sum + x.p, 0), rest });
  const lanes = shown.map((x, rank) => ({ ...x, width: x.p * TRUNK, start: 0, place: placeOf(rank, shown.length) }));
  let left = -TRUNK / 2;
  for (const l of [...lanes].sort((a, b) => a.place - b.place)) {
    l.start = left + l.width / 2;
    left += l.width;
  }
  return lanes;
}

export const percent = (p: number) => (p > 0 && p < 0.005 ? "<1%" : `${Math.round(p * 100)}%`);
