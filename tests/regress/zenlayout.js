// With "Use Zen's expanded layout" (zen-layout), the expanded grid shows essentials side by side.
// Test: in the collapsed sidebar, 2 essentials share one row, as in the grid.
// The tiles stay inside the collapsed sidebar.
const T = Services.wm.getMostRecentWindow("navigator:browser").T, { w, d } = T;
Services.prefs.setBoolPref("mod.expand-on-hover.zen-layout", true);
const tabs = T.addTabs(2);
for (const t of tabs) w.gZenPinnedTabManager.addToEssentials(t);
await T.sleep(1200);
T.essRows = () => {
  const box = [...d.querySelectorAll(".zen-essentials-container")].find(e => e.checkVisibility());
  const tiles = [...box.querySelectorAll("tab[zen-essential]")].filter(t => t.checkVisibility()).map(T.rect);
  return { rows: new Set(tiles.map(r => Math.round(r.y))).size, tiles, box: T.rect(box) };
};
const c = T.essRows();
T.check("collapsed: 2 essentials on one row", c.tiles.length === 2 && c.rows === 1, c.tiles.map(r => [r.x, r.y, r.w]));
T.check("collapsed: tiles inside the strip, clear of its edges", c.tiles.every(r => r.x >= c.box.x + 2 && r.r <= c.box.r - 2),
  { tiles: c.tiles.map(r => [r.x, r.r]), box: [c.box.x, c.box.r] });
T.collapsedRows = c.rows;
return "ok";
//@shot collapsed
//@move 30 300
const T = Services.wm.getMostRecentWindow("navigator:browser").T;
await T.sleep(1500);
const e = T.essRows();
T.check("expanded", T.expanded());
T.check("expanded grid has as many rows as the collapsed strip", e.rows === T.collapsedRows, { collapsed: T.collapsedRows, expanded: e.rows });
Services.prefs.clearUserPref("mod.expand-on-hover.zen-layout");
return "ok";
//@shot expanded
