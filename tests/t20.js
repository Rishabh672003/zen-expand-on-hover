// Close button: size of the drawn "x" and its gap to the highlight's right edge, on a hovered tab.
const w = Services.wm.getMostRecentWindow("navigator:browser");
const tab = w.gBrowser.visibleTabs.find(t => !t.pinned && !t.hasAttribute("zen-essential") && t.checkVisibility());
w.__t.t20 = tab;
const b = tab.getBoundingClientRect();
return { rx: Math.round(b.x + 120), ry: Math.round(b.y + b.height / 2) };
//@move $
const w = Services.wm.getMostRecentWindow("navigator:browser");
await w.__t.sleep(800);
const tab = w.__t.t20;
const btn = tab.querySelector(".tab-close-button");
const bg = tab.querySelector(".tab-background").getBoundingClientRect();
const bb = btn.getBoundingClientRect();
const line = w.getComputedStyle(btn, "::before").width;
return { hovered: tab.matches(":hover"), closeVisible: btn.checkVisibility(), xLineLength: line, closeBtn: [Math.round(bb.x), Math.round(bb.right)], highlight: [Math.round(bg.x), Math.round(bg.right)], gapToHighlightEdge: Math.round(bg.right - bb.right) };
//@shot close-hover
//@move 900 600
