// Pointer parked near the boundary between the top toolbar and the sidebar: does the overlay
// flip open/closed repeatedly? Counts expand/collapse toggles over 3s at several heights.
const w = Services.wm.getMostRecentWindow("navigator:browser");
const d = w.document;
w.__f = { sleep: ms => new Promise(r => w.setTimeout(r, ms)), results: {} };
w.__f.count = () => new Promise(res => {
  let toggles = 0;
  const mo = new w.MutationObserver(() => toggles++);
  mo.observe(d.documentElement, { attributes: true, attributeFilter: ["zen-eoh-expanded"] });
  w.setTimeout(() => { mo.disconnect(); res(toggles); }, 3000);
});
const tb = d.getElementById("navigator-toolbox").getBoundingClientRect();
const nav = d.getElementById("nav-bar").getBoundingClientRect();
return { toolbox: [tb.x, tb.y, tb.width].map(Math.round), navBottom: Math.round(nav.bottom), navLeft: Math.round(nav.x) };
//@move 900 600
//@move 6 30
const w = Services.wm.getMostRecentWindow("navigator:browser"); w.__f.results["x6,y30"] = await w.__f.count(); return 0;
//@move 900 600
//@move 6 36
const w = Services.wm.getMostRecentWindow("navigator:browser"); w.__f.results["x6,y36"] = await w.__f.count(); return 0;
//@move 900 600
//@move 30 37
const w = Services.wm.getMostRecentWindow("navigator:browser"); w.__f.results["x30,y37"] = await w.__f.count(); return 0;
//@move 900 600
//@move 30 39
const w = Services.wm.getMostRecentWindow("navigator:browser"); w.__f.results["x30,y39"] = await w.__f.count(); return 0;
//@move 900 600
//@move 30 300
const w = Services.wm.getMostRecentWindow("navigator:browser"); w.__f.results["x30,y300 (control)"] = await w.__f.count(); return 0;
//@move 900 600
//@move 6 30
const w = Services.wm.getMostRecentWindow("navigator:browser"); await w.__f.sleep(500); w.__f.results.bandThenDown_beforeMove = w.document.documentElement.getAttribute("zen-eoh-expanded"); return 0;
//@move 6 300
const w = Services.wm.getMostRecentWindow("navigator:browser"); await w.__f.sleep(500); w.__f.results.bandThenDown_afterMovingDown = w.document.documentElement.getAttribute("zen-eoh-expanded"); return w.__f.results;
//@move 900 600
