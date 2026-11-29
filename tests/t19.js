// Hit-test across a tab row in the hover overlay: which x positions actually hit the tab?
const w = Services.wm.getMostRecentWindow("navigator:browser");
return 1;
//@move 30 400
const w = Services.wm.getMostRecentWindow("navigator:browser");
const d = w.document;
await w.__t.sleep(700);
const tbr = d.getElementById("navigator-toolbox").getBoundingClientRect();
const out = {};
for (const kind of ["normal", "essential"]) {
  const tab = w.gBrowser.visibleTabs.find(t => (kind === "essential") === t.hasAttribute("zen-essential") && !t.pinned === (kind === "normal") && t.checkVisibility());
  if (!tab) continue;
  const r = tab.getBoundingClientRect();
  const y = r.y + r.height / 2;
  const misses = [];
  for (let x = Math.ceil(tbr.x); x < tbr.right; x++) {
    const el = d.elementFromPoint(x, y);
    if (!el?.closest?.(".tabbrowser-tab")) misses.push(x);
  }
  const ranges = []; for (const x of misses) { const last = ranges.at(-1); if (last && x === last[1] + 1) last[1] = x; else ranges.push([x, x]); }
  out[kind] = { tabX: [Math.round(r.x), Math.round(r.right)], card: [Math.round(tbr.x), Math.round(tbr.right)], deadZones: ranges.map(([a, b]) => a === b ? `${a}` : `${a}-${b}`) };
}
{
  const nt = [...d.querySelectorAll("zen-workspace[active] #tabs-newtab-button")][0];
  const r = nt.getBoundingClientRect();
  const y = r.y + r.height / 2;
  const misses = [];
  for (let x = Math.ceil(tbr.x); x < tbr.right; x++) if (!d.elementFromPoint(x, y)?.closest?.("#tabs-newtab-button")) misses.push(x);
  out.newtab = { x: [Math.round(r.x), Math.round(r.right)], deadZones: misses.length ? `${misses[0]}..${misses.at(-1)} (${misses.length}px)` : [] };
}
return out;
//@move 900 600
