import { CONST } from "./const";

// Safari's gesture events aren't in TypeScript's DOM types.
declare global {
  interface GestureEvent extends UIEvent {
    readonly scale: number;
  }
  interface HTMLElementEventMap {
    gesturestart: GestureEvent;
    gesturechange: GestureEvent;
  }
}

let scale = 1;

const slot = document.querySelector<HTMLElement>("#hive-slot");
const hive = document.querySelector<HTMLElement>("#hive");
const zoomInBtn = document.querySelector<HTMLButtonElement>("#zoom-in");
const zoomOutBtn = document.querySelector<HTMLButtonElement>("#zoom-out");

// Largest zoom that fits: how much the hive could still grow inside the slot, times the current zoom
function maxZoom(): number {
  if (!slot || !hive) return 1;
  const { width, height } = hive.getBoundingClientRect();
  if (!width || !height) return 1;
  return scale * Math.min(slot.clientWidth / width, slot.clientHeight / height);
}

function setScale(s: number) {
  if (!hive || !Number.isFinite(s)) return;
  const max = maxZoom();
  scale = Math.min(max, Math.max(CONST.MIN_ZOOM, s));
  hive.style.setProperty("--zoom", String(scale));
  zoomInBtn?.setAttribute("aria-disabled", String(scale >= max - 0.001));
  zoomOutBtn?.setAttribute(
    "aria-disabled",
    String(scale <= CONST.MIN_ZOOM + 0.001),
  );
}

// ---- Buttons (setScale already stops at the limits) ----
zoomInBtn?.addEventListener("click", () => setScale(scale * CONST.ZOOM_STEP));
zoomOutBtn?.addEventListener("click", () => setScale(scale / CONST.ZOOM_STEP));

// ---- Ctrl/Cmd + wheel, and trackpad pinch in Chrome/Edge/Firefox ----
slot?.addEventListener(
  "wheel",
  (e) => {
    if (!e.ctrlKey && !e.metaKey) return;
    e.preventDefault();
    setScale(scale * Math.exp(-e.deltaY * 0.01));
  },
  { passive: false },
);

// ---- Touch pinch (Android, iOS, touch laptops) ----
const pointers = new Map<number, { x: number; y: number }>();
let startDist = 0;
let startScale = 1;

const dist = () => {
  const [a, b] = [...pointers.values()];
  return a && b ? Math.hypot(a.x - b.x, a.y - b.y) : 0;
};
const rebase = () => {
  if (pointers.size === 2) {
    startDist = dist();
    startScale = scale;
  }
};

slot?.addEventListener("pointerdown", (e) => {
  if (e.pointerType !== "touch") return;
  pointers.set(e.pointerId, { x: e.clientX, y: e.clientY });
  rebase();
});
slot?.addEventListener("pointermove", (e) => {
  if (!pointers.has(e.pointerId)) return;
  pointers.set(e.pointerId, { x: e.clientX, y: e.clientY });
  if (pointers.size === 2 && startDist > 0)
    setScale(startScale * (dist() / startDist));
});
const end = (e: PointerEvent) => {
  pointers.delete(e.pointerId);
  rebase();
};
slot?.addEventListener("pointerup", end);
slot?.addEventListener("pointercancel", end);

// ---- Mac Safari trackpad pinch; skipped on iOS while a touch pinch is active ----
let gestureStart = 1;
slot?.addEventListener("gesturestart", (e) => {
  e.preventDefault();
  gestureStart = scale;
});
slot?.addEventListener("gesturechange", (e) => {
  e.preventDefault();
  if (pointers.size > 0) return;
  setScale(gestureStart * e.scale);
});

// Room changes when the window resizes or the phone rotates
window.addEventListener("resize", () => setScale(scale));

setScale(1);
