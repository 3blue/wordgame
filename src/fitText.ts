import { CONST } from "./const";

const box = document.querySelector<HTMLElement>("#current");

function fitText() {
  if (!box) return;
  box.style.fontSize = `${CONST.MAX_REM}rem`;
  const ratio = box.clientWidth / box.scrollWidth;
  if (ratio < 1)
    box.style.fontSize = `max(${CONST.MIN_REM}rem, ${CONST.MAX_REM * ratio * CONST.SAFETY}rem)`;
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

export {};
