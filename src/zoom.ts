// Safari's non-standard gesture events
interface GestureEvent extends UIEvent {
  readonly scale: number;
  readonly rotation: number;
  readonly clientX: number;
  readonly clientY: number;
}

const hive = document.getElementById("hive");
let scale = 1;
const MIN = 0.5;
// NOTE: TESTED.  This can change if we change UI
const MAX = 1.6;

function setScale(s: number) {
  scale = Math.min(MAX, Math.max(MIN, s));
  if (hive) hive.style.transform = `scale(${scale})`;
  console.log(scale);
}

// Ctrl/Cmd + wheel, plus trackpad pinch (Chrome/Edge/Firefox), only while over the element
hive?.addEventListener(
  "wheel",
  (e) => {
    if (!e.ctrlKey && !e.metaKey) return;
    e.preventDefault();
    setScale(scale * Math.exp(-e.deltaY * 0.01));
  },
  { passive: false },
);

// Safari trackpad pinch
let start = 1;
hive?.addEventListener("gesturestart", (e) => {
  e.preventDefault();
  start = scale;
});
hive?.addEventListener("gesturechange", (e) => {
  e.preventDefault();
  setScale(start * (e as GestureEvent).scale);
});
