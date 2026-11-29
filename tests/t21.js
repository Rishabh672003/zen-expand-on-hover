// Click (press, hold, release) on the CURRENT tab in the hover overlay: what moves, and why?
const w = Services.wm.getMostRecentWindow("navigator:browser");
const d = w.document;
w.__c = { sleep: ms => new Promise(r => w.setTimeout(r, ms)) };
const tab = w.gBrowser.selectedTab;
w.__c.tab = tab;
w.__c.snap = () => {
  const r = s => { const e = tab.querySelector(s); if (!e) return null; const b = e.getBoundingClientRect(); return `${b.x.toFixed(1)},${b.y.toFixed(1)} w${b.width.toFixed(1)}`; };
  const cs = w.getComputedStyle(tab);
  const tc = w.getComputedStyle(tab.querySelector(".tab-content"));
  return { label: r(".tab-label-container"), close: r(".tab-close-button"), icon: r(".tab-icon-image"), content: r(".tab-content"),
    attrs: [...tab.attributes].map(a => a.name).filter(n => !/^(id|class|style|label|image|linkedpanel|aria|fadein|context|iconloadingprincipal|crop|pending|lastaccessed|zen-workspace-id|zen-pin-id)/.test(n)).join(" "),
    tabScale: cs.scale, tabTransform: cs.transform, contentMargin: tc.marginInlineStart, contentPad: tc.paddingInlineStart + "/" + tc.paddingInlineEnd,
    anims: d.getAnimations().filter(a => tab.contains(a.effect.target)).map(a => (a.transitionProperty || a.animationName) + "@" + (a.effect.target.className || a.effect.target.localName).toString().split(" ")[0]).join(",") };
};
return { selectedIsVisible: tab.checkVisibility(), label: tab.label };
//@move 30 400
const w = Services.wm.getMostRecentWindow("navigator:browser");
await w.__c.sleep(700);
const b = w.__c.tab.getBoundingClientRect();
return { rx: Math.round(b.x + 90), ry: Math.round(b.y + b.height / 2) };
//@move $
// pointer now rests on the current tab (hover state settled) before pressing
const w = Services.wm.getMostRecentWindow("navigator:browser");
await w.__c.sleep(500);
w.__c.before = w.__c.snap();
const b = w.__c.tab.getBoundingClientRect();
return { rx: Math.round(b.x + 90), ry: Math.round(b.y + b.height / 2) };
//@down $
const w = Services.wm.getMostRecentWindow("navigator:browser");
await w.__c.sleep(40); const d40 = w.__c.snap();
await w.__c.sleep(250); const held = w.__c.snap();
w.__c.held = { d40, held };
return 0;
//@up
const w = Services.wm.getMostRecentWindow("navigator:browser");
await w.__c.sleep(40); const u40 = w.__c.snap();
await w.__c.sleep(400); const after = w.__c.snap();
return { before: w.__c.before, pressed40ms: w.__c.held.d40, pressedHeld: w.__c.held.held, released40ms: u40, releasedLater: after };
//@move 900 600
