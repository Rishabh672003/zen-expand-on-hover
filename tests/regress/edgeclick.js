// Real press-and-release at the edges of essentials (sidebar hover-expanded) must switch to the
// essential: at the window's left edge, 1px inside each edge, and in the 4px gap between two
// essentials (each half goes to the nearer one). Reported: clicking the extreme edge of an
// essential sometimes doesn't switch to it (the gaps and the window's first 2px hit nothing).
const T = Services.wm.getMostRecentWindow("navigator:browser").T, { w, g } = T;
const tabs = T.addTabs(4);
await T.sleep(800);
w.gZenPinnedTabManager.addToEssentials(tabs[0]);
w.gZenPinnedTabManager.addToEssentials(tabs[1]);
await T.sleep(800);
T.ess = tabs.slice(0, 2); T.other = tabs[3]; T.i = 0;
// [name, essential expected, point from the two rects, press shrink disabled]
T.cases = [
  ["window edge x=0", 0, (a) => [0, a.cy]],
  ["left edge", 0, (a) => [a.x + 1, a.cy]],
  ["right edge", 0, (a) => [a.r - 2, a.cy]],
  ["top edge", 0, (a) => [a.cx, a.y + 1]],
  ["gap, just below the first", 0, (a) => [a.cx, a.b + 0.5]],
  ["gap, just above the second", 1, (a, b) => [b.cx, b.y - 1]],
  ["bottom edge", 1, (a, b) => [b.cx, b.b - 2]],
  ["window edge x=0, no press shrink", 1, (a, b) => [0, b.cy], true],
].map(([name, want, at, off]) => ({ name, want, at, off: !!off }));
T.next = async () => {
  const c = T.cases[T.i];
  Services.prefs.setBoolPref("mod.expand-on-hover.disable-click-animation", c.off);
  g.selectedTab = T.other;
  await T.sleep(400);
  c.at = c.at(...T.ess.map(T.rect)).map(Math.floor);
  return { rx: c.at[0], ry: c.at[1] };
};
T.done = () => { const c = T.cases[T.i++]; c.got = T.ess.indexOf(g.selectedTab); return c; };
return T.cases.length;
//@move 30 400
const T = Services.wm.getMostRecentWindow("navigator:browser").T, { d } = T;
await T.sleep(800);
// The click area sits under the tile's contents: the icon itself is still what's hit there.
const icon = T.ess[0].querySelector(".tab-icon-stack"), r = T.rect(icon);
T.check("tile contents still on top", d.elementFromPoint(r.cx, r.cy) !== T.ess[0], d.elementFromPoint(r.cx, r.cy)?.className);
return T.expanded();
//@chrome
return await Services.wm.getMostRecentWindow("navigator:browser").T.next();
//@down $
await Services.wm.getMostRecentWindow("navigator:browser").T.sleep(300);
//@up
await Services.wm.getMostRecentWindow("navigator:browser").T.sleep(400);
return Services.wm.getMostRecentWindow("navigator:browser").T.done();
//@chrome
return await Services.wm.getMostRecentWindow("navigator:browser").T.next();
//@down $
await Services.wm.getMostRecentWindow("navigator:browser").T.sleep(300);
//@up
await Services.wm.getMostRecentWindow("navigator:browser").T.sleep(400);
return Services.wm.getMostRecentWindow("navigator:browser").T.done();
//@chrome
return await Services.wm.getMostRecentWindow("navigator:browser").T.next();
//@down $
await Services.wm.getMostRecentWindow("navigator:browser").T.sleep(300);
//@up
await Services.wm.getMostRecentWindow("navigator:browser").T.sleep(400);
return Services.wm.getMostRecentWindow("navigator:browser").T.done();
//@chrome
return await Services.wm.getMostRecentWindow("navigator:browser").T.next();
//@down $
await Services.wm.getMostRecentWindow("navigator:browser").T.sleep(300);
//@up
await Services.wm.getMostRecentWindow("navigator:browser").T.sleep(400);
return Services.wm.getMostRecentWindow("navigator:browser").T.done();
//@chrome
return await Services.wm.getMostRecentWindow("navigator:browser").T.next();
//@down $
await Services.wm.getMostRecentWindow("navigator:browser").T.sleep(300);
//@up
await Services.wm.getMostRecentWindow("navigator:browser").T.sleep(400);
return Services.wm.getMostRecentWindow("navigator:browser").T.done();
//@chrome
return await Services.wm.getMostRecentWindow("navigator:browser").T.next();
//@down $
await Services.wm.getMostRecentWindow("navigator:browser").T.sleep(300);
//@up
await Services.wm.getMostRecentWindow("navigator:browser").T.sleep(400);
return Services.wm.getMostRecentWindow("navigator:browser").T.done();
//@chrome
return await Services.wm.getMostRecentWindow("navigator:browser").T.next();
//@down $
await Services.wm.getMostRecentWindow("navigator:browser").T.sleep(300);
//@up
await Services.wm.getMostRecentWindow("navigator:browser").T.sleep(400);
return Services.wm.getMostRecentWindow("navigator:browser").T.done();
//@chrome
return await Services.wm.getMostRecentWindow("navigator:browser").T.next();
//@down $
await Services.wm.getMostRecentWindow("navigator:browser").T.sleep(300);
//@up
await Services.wm.getMostRecentWindow("navigator:browser").T.sleep(400);
return Services.wm.getMostRecentWindow("navigator:browser").T.done();
//@chrome
const T = Services.wm.getMostRecentWindow("navigator:browser").T;
Services.prefs.clearUserPref("mod.expand-on-hover.disable-click-animation");
for (const c of T.cases) T.check(`press at ${c.name} selects essential ${c.want}`, c.got === c.want, { at: c.at, got: c.got });
return T.cases.map(c => [c.name, c.at, c.got]);
