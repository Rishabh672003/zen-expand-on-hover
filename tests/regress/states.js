// Tile states read on light and dark themes alike (hover-expanded): a hovered essential is a
// clear step above a resting one, and the current tab's edge is clearly stronger than an
// essential's. (On dark themes the current tab used to look like an essential, and hovering an
// essential barely changed it.)
const T = Services.wm.getMostRecentWindow("navigator:browser").T, { w, g } = T;
const tabs = ["about:preferences", "about:addons", "about:config", "about:support", "about:robots"].map(u => T.addTabs(1, u)[0]);
await T.sleep(1500);
for (const t of tabs.slice(0, 3)) w.gZenPinnedTabManager.addToEssentials(t);
await T.sleep(800);
g.selectedTab = tabs[4];
await T.sleep(1000);
T.ess = tabs.slice(0, 3); T.sel = tabs[4];
const r = T.rect(T.ess[1]);
return { rx: Math.round(r.cx), ry: Math.round(r.cy) };
//@move $
const T = Services.wm.getMostRecentWindow("navigator:browser").T;
await T.sleep(1500);
T.check("expanded, pointer on the second essential", T.expanded() && T.ess[1].matches(":hover"));
// Average of r, g, b at a point; tiles are grey on both default themes.
const lum = async (x, y) => { const [[a, b, c]] = await T.pixels(Math.round(x), Math.round(y)); return (a + b + c) / 3; };
const bg = t => T.rect(t.querySelector(".tab-background"));
T.measure = async () => {
  const rest = bg(T.ess[0]), hover = bg(T.ess[1]), sel = bg(T.sel);
  return {
    restFill: await lum(rest.x + rest.w * 0.8, rest.cy), hoverFill: await lum(hover.x + hover.w * 0.8, hover.cy),
    restEdge: await lum(rest.x, rest.cy), selEdge: await lum(sel.x, sel.cy),
  };
};
const out = {};
for (const dark of [1, 0]) {
  Services.prefs.setIntPref("ui.systemUsesDarkTheme", dark);
  await T.sleep(1200);
  const m = out[dark ? "dark" : "light"] = await T.measure();
  const name = dark ? "dark" : "light";
  T.check(`${name}: hovered essential stands out from a resting one`, Math.abs(m.hoverFill - m.restFill) >= 10, m);
  // Dark needs the bigger gap: the old edge (81 vs 47) still read as an essential there.
  T.check(`${name}: current tab's edge clearly stronger than an essential's`, Math.abs(m.selEdge - m.restEdge) >= (dark ? 45 : 25), m);
}
Services.prefs.clearUserPref("ui.systemUsesDarkTheme");
return out;
