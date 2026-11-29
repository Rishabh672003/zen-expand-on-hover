// Press and hold on the CURRENT tab's icon: does the icon move or scale? Collapsed and expanded.
const w = Services.wm.getMostRecentWindow("navigator:browser");
w.__i = { sleep: ms => new Promise(r => w.setTimeout(r, ms)) };
w.__i.icon = () => {
  const t = w.gBrowser.selectedTab;
  const img = t.querySelector(".tab-icon-image"), st = t.querySelector(".tab-icon-stack");
  const b = img.getBoundingClientRect();
  const sc = e => w.getComputedStyle(e).scale + "/" + w.getComputedStyle(e).transform.slice(0, 30);
  return { pos: `${b.x.toFixed(1)},${b.y.toFixed(1)} ${b.width.toFixed(1)}`, imgScale: sc(img), stackScale: sc(st), tabScale: sc(t), contentScale: sc(t.querySelector(".tab-content")), anims: w.document.getAnimations().filter(a => t.contains(a.effect.target)).map(a => (a.transitionProperty || a.animationName) + "@" + String(a.effect.target.className).split(" ")[0]).join(",") };
};
// collapsed: keep the overlay from opening while we press
Services.prefs.setStringPref("mod.expand-on-hover.open-delay", "800");
const b = w.gBrowser.selectedTab.querySelector(".tab-icon-image").getBoundingClientRect();
w.__i.c0 = w.__i.icon();
return { rx: Math.round(b.x + 8), ry: Math.round(b.y + 8) };
//@down $
const w = Services.wm.getMostRecentWindow("navigator:browser"); await w.__i.sleep(150); w.__i.c1 = w.__i.icon(); return 0;
//@up
const w = Services.wm.getMostRecentWindow("navigator:browser");
await w.__i.sleep(200); const c2 = w.__i.icon();
const collapsed = { before: w.__i.c0, pressed: w.__i.c1, released: c2, expandedDuring: w.document.documentElement.getAttribute("zen-eoh-expanded") };
w.__i.collapsed = collapsed;
Services.prefs.clearUserPref("mod.expand-on-hover.open-delay");
return 0;
//@move 900 600
//@move 30 300
const w = Services.wm.getMostRecentWindow("navigator:browser");
await w.__i.sleep(700);
const b = w.gBrowser.selectedTab.querySelector(".tab-icon-image").getBoundingClientRect();
return { rx: Math.round(b.x + 8), ry: Math.round(b.y + 8) };
//@move $
const w = Services.wm.getMostRecentWindow("navigator:browser"); await w.__i.sleep(400); w.__i.e0 = w.__i.icon();
const b = w.gBrowser.selectedTab.querySelector(".tab-icon-image").getBoundingClientRect();
return { rx: Math.round(b.x + 8), ry: Math.round(b.y + 8) };
//@down $
const w = Services.wm.getMostRecentWindow("navigator:browser"); await w.__i.sleep(150); w.__i.e1 = w.__i.icon(); return 0;
//@up
const w = Services.wm.getMostRecentWindow("navigator:browser");
await w.__i.sleep(200);
return { collapsed: w.__i.collapsed, expanded: { before: w.__i.e0, pressed: w.__i.e1, released: w.__i.icon() } };
//@move 900 600
