import { CONST, MSG } from "./const";

const box = document.querySelector<HTMLElement>("#current");
const message = document.querySelector<HTMLElement>("#message");
const ctx = document.createElement("canvas").getContext("2d")!;

let isTooLong = false;
let previousMessage = "";

/** Width of MAX_WS capital W's at the box's current font size. */
function getLimitWidth(el: HTMLElement) {
  const s = getComputedStyle(el);
  ctx.font = `${s.fontStyle} ${s.fontWeight} ${s.fontSize} ${s.fontFamily}`;
  const spacing = (parseFloat(s.letterSpacing) || 0) * CONST.MAX_CHAR;
  return ctx.measureText("W".repeat(CONST.MAX_CHAR)).width + spacing;
}

function setTooLong(next: boolean) {
  if (!message || next === isTooLong) return;
  isTooLong = next;
  if (next) {
    previousMessage = message.textContent ?? "";
    message.textContent = MSG.TOO_LONG;
  } else if (message.textContent === MSG.TOO_LONG) {
    message.textContent = previousMessage;
  }
}

function fitText() {
  if (!box) return;
  box.style.fontSize = `${CONST.MAX_REM}rem`; // measure at full size

  const boxWidth = box.clientWidth;
  const textWidth = box.scrollWidth;
  const limitWidth = getLimitWidth(box);

  const scale = boxWidth / textWidth;
  if (scale < 1)
    box.style.fontSize = `${CONST.MAX_REM * scale * CONST.SAFETY}rem`;

  setTooLong(textWidth > boxWidth && textWidth > limitWidth + 1);
}

if (box) {
  new MutationObserver(fitText).observe(box, {
    childList: true,
    characterData: true,
    subtree: true,
  });
}
window.addEventListener("resize", fitText);
document.fonts.ready.then(fitText);

export function isEntryTooLong() {
  return isTooLong;
}
