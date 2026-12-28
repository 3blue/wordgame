const box = document.querySelector<HTMLElement>("#current");

function fitText() {
  if (!box) return;
  box.style.fontSize = "4rem";
  const ratio = box.clientWidth / box.scrollWidth;
  if (ratio < 1) box.style.fontSize = `max(1rem, ${4 * ratio * 0.98}rem)`;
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
