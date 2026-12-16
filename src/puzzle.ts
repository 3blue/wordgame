// Shared by the page (src/game.ts) and the fetch script (scripts/fetch-puzzles.ts).

export type Puzzle = {
  center: string;
  outer: string[];
  answers: string[]; // pangrams included
};

// Today's puzzle date (YYYY-MM-DD).
// New puzzles drop at midnight Pacific (3am Eastern).
const pacific = new Intl.DateTimeFormat("en-US", {
  timeZone: "America/Los_Angeles",
  year: "numeric",
  month: "2-digit",
  day: "2-digit",
});

export function puzzleDate(now: Date = new Date()) {
  const parts = pacific.formatToParts(now);
  const get = (type: string) => parts.find((p) => p.type === type)?.value;
  return `${get("year")}-${get("month")}-${get("day")}`;
}
