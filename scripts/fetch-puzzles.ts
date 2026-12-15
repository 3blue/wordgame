/// <reference types="node" />
// Fetches today's NYT Spelling Bee puzzle and up to DAYS_AHEAD days after it into
// public/puzzles.json, so the site has weeks of puzzles between deploys.
// Fails (exit 1) if today's puzzle can't be fetched. Stops at the first later date
// that 404s (not published yet; NYT currently publishes about 4 weeks ahead).

import { writeFile } from "node:fs/promises";
import { puzzleDate, type Puzzle } from "../src/puzzle.ts";

async function fetchPuzzle(date: string): Promise<Puzzle | null> {
  // Unofficial Spelling Bee API. Not guaranteed to work forever.
  const url = `https://www.nytimes.com/svc/spelling-bee/v1/${date}.json`;
  const res = await fetch(url);
  if (res.status === 404) return null;
  if (!res.ok) throw new Error(`${url}: HTTP ${res.status}`);
  const raw = await res.json();
  if (!raw.center_letter || !raw.outer_letters || !raw.answers)
    throw new Error(`${url}: unexpected response format`);
  return {
    center: raw.center_letter.toLowerCase(),
    outer: [...raw.outer_letters.toLowerCase()],
    answers: [...(raw.pangrams ?? []), ...raw.answers].map((w: string) => w.toLowerCase()),
  };
}

const DAYS_AHEAD = 28;

const today = puzzleDate();
const puzzles: Record<string, Puzzle> = {};
for (let i = 0; i <= DAYS_AHEAD; i++) {
  const d = new Date(today + "T00:00:00Z");
  d.setUTCDate(d.getUTCDate() + i);
  const date = d.toISOString().slice(0, 10);
  const puzzle = await fetchPuzzle(date);
  if (!puzzle) {
    if (i === 0) throw new Error(`No puzzle for today (${today}).`);
    continue;
  }
  puzzles[date] = puzzle;
}

await writeFile("public/puzzles.json", JSON.stringify(puzzles));
const dates = Object.keys(puzzles);
console.log(`Wrote public/puzzles.json: ${dates.length} puzzles, ${dates[0]} to ${dates.at(-1)}`);
