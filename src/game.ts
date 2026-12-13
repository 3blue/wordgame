import { puzzleDate, type Puzzle } from "./puzzle.ts";

// Today's NYT puzzle, from public/puzzles.json (written by scripts/fetch-puzzles.ts).
const date = puzzleDate();
const puzzle: Puzzle | undefined = await fetch(import.meta.env.BASE_URL + "puzzles.json", {
  cache: "no-cache",
})
  .then((res) => res.json())
  .then((puzzles) => puzzles[date])
  .catch(() => undefined);
if (!puzzle) {
  document.getElementById("message")!.textContent = "Today's puzzle isn't available.";
  throw new Error(`No puzzle for ${date}.`); // stop: there is nothing to play
}
const { center: CENTER, outer: OUTER, answers: ANSWERS } = puzzle;

const found: string[] = [];
let score = 0;
let current = ""; // word being built by tapping tiles
let outerOrder = [...OUTER]; // display order of the outer tiles (shuffle changes this)
const $ = (id: string) => {
  const el = document.getElementById(id);
  if (!el) throw new Error(`Element ${el} not found.`);
  return el;
};

const isPangram = (word: string) => new Set(word).size === 7;

function points(word: string) {
  let p = word.length === 4 ? 1 : word.length;
  if (isPangram(word)) p += 7;
  return p;
}

const MAX_SCORE = ANSWERS.reduce((sum, w) => sum + points(w), 0);

// Returns an error message, or null if the word is valid.
function check(word: string) {
  if (word.length < 4) return "Too short.";
  if (!word.includes(CENTER)) return "Missing center letter.";
  if ([...word].some((ch) => ch !== CENTER && !OUTER.includes(ch)))
    return "Bad letters.";
  if (found.includes(word)) return "Already found.";
  if (!ANSWERS.includes(word)) return "Not in word list.";
  return null;
}

function submit() {
  const word = current;
  current = "";
  renderCurrent();
  const error = check(word);
  if (error) {
    $("message").textContent = error;
    return;
  }
  found.push(word);
  score += points(word);
  $("message").textContent = isPangram(word) ? "PANGRAM!!!" : "Nice!";
  render();
}

function render() {
  $("score").textContent = score + " / " + MAX_SCORE + " points";
  $("count").textContent = found.length + " / " + ANSWERS.length + " words";
  const list = $("found");
  if (list) {
    list.replaceChildren(
      ...[...found].sort().map((w) => {
        const li = document.createElement("li");
        li.textContent = w;
        return li;
      }),
    );
  }
}

function renderCurrent() {
  $("current").textContent = current;
}

// Letter colour: one of the letter packs in assets/<Color> Letters/, remembered per device.
const LETTER_COLORS = ["Black", "White", "Gold"] as const;
type LetterColor = (typeof LETTER_COLORS)[number];
const COLOR_KEY = "wordlab-letter-color";
const isLetterColor = (c: string | null): c is LetterColor =>
  (LETTER_COLORS as readonly (string | null)[]).includes(c);

function loadLetterColor(): LetterColor {
  try {
    const saved = localStorage.getItem(COLOR_KEY);
    if (isLetterColor(saved)) return saved;
  } catch {}
  return "Black";
}
let letterColor = loadLetterColor();
const swatches = document.querySelectorAll<HTMLElement>("#letter-colors button");

function setLetterColor(color: LetterColor) {
  letterColor = color;
  try {
    localStorage.setItem(COLOR_KEY, color);
  } catch {}
  swatches.forEach((s) =>
    s.setAttribute("aria-checked", String(s.dataset.color === color)),
  );
  buildHive();
}

// Tile 0 is the center; tiles 1-6 go clockwise from the top.
const tiles = document.querySelectorAll<HTMLElement>("#hive .tile");

function buildHive() {
  [CENTER, ...outerOrder].forEach((letter, i) => {
    const tile = tiles[i];
    if (tile) {
      tile.dataset.letter = letter;
      tile.setAttribute("aria-label", letter.toUpperCase());
      tile.style.backgroundImage =
        'url("assets/' + letterColor + "%20Letters/" + letter.toUpperCase() + '.png")';
    }
  });
}

function shuffle() {
  for (let i = outerOrder.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [outerOrder[i], outerOrder[j]] = [outerOrder[j]!, outerOrder[i]!];
  }
  buildHive();
}

function addCharToCurrent(char: string) {
  current += char;
  renderCurrent();
}

function delCharFromCurrent() {
  current = current.slice(0, -1);
  renderCurrent();
}

tiles.forEach((tile) => {
  tile.addEventListener("click", () => {
    tile.dataset.letter && addCharToCurrent(tile.dataset.letter);
  });
});
$("delete").addEventListener("click", () => {
  delCharFromCurrent();
});
$("shuffle").addEventListener("click", shuffle);
swatches.forEach((s) => {
  s.addEventListener("click", () => {
    const c = s.dataset.color ?? null;
    if (isLetterColor(c)) setLetterColor(c);
  });
});
$("enter").addEventListener("click", submit);

window.addEventListener("keydown", (e) => {
  if (OUTER.includes(e.key) || CENTER.includes(e.key)) {
    addCharToCurrent(e.key);
  } else if (e.key === "Backspace") {
    delCharFromCurrent();
  } else if (e.key === "Enter") {
    submit();
  } else {
    return;
  }
});

// At midnight Pacific a new puzzle is out: offer to load it. Tappable, because
// a home-screen app on iPhone has no reload button or pull-to-refresh.
setInterval(() => {
  if (puzzleDate() !== date) {
    $("message").textContent = "New puzzle! Tap here to load it.";
    $("message").onclick = () => location.reload();
  }
}, 1000);

setLetterColor(letterColor);
render();
