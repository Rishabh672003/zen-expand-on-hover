// Pointing at and clicking the current tab must not move its title or close button.
const w = Services.wm.getMostRecentWindow("navigator:browser");
w.__c = w.__c || { sleep: ms => new Promise(r => w.setTimeout(r, ms)) };
w.__c.pos = () => {
  const t = w.gBrowser.selectedTab;
  const r = s => { const b = t.querySelector(s).getBoundingClientRect(); return `${Math.round(b.x)},${Math.round(b.width)}`; };
  const cb = t.querySelector(".tab-close-button");
  return { label: r(".tab-label-container"), close: r(".tab-close-button"), closeVisible: w.getComputedStyle(cb).visibility };
};
return 1;
//@move 30 300
const w = Services.wm.getMostRecentWindow("navigator:browser");
await w.__c.sleep(700);
w.__c.p0 = w.__c.pos();
const b = w.gBrowser.selectedTab.getBoundingClientRect();
return { rx: Math.round(b.x + 90), ry: Math.round(b.y + b.height / 2) };
//@move $
const w = Services.wm.getMostRecentWindow("navigator:browser"); await w.__c.sleep(400); w.__c.p1 = w.__c.pos();
const b = w.gBrowser.selectedTab.getBoundingClientRect();
return { rx: Math.round(b.x + 90), ry: Math.round(b.y + b.height / 2) };
//@down $
//@up
const w = Services.wm.getMostRecentWindow("navigator:browser"); await w.__c.sleep(400); const p2 = w.__c.pos();
const same = (a, b) => a.label === b.label && a.close === b.close;
return { notHovered: w.__c.p0, hovered: w.__c.p1, afterClick: p2, NOTHING_MOVES: same(w.__c.p0, w.__c.p1) && same(w.__c.p1, p2) };
//@move 900 600
