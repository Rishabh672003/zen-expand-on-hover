// Is the COLLAPSED layout stable on its own, and unchanged after a hover cycle?
const MOD = "/home/rishabh/projects/zen-expand-on-hover/";
const w = Services.wm.getMostRecentWindow("navigator:browser");
const d = w.document;
w.__t = { sleep: ms => new Promise(r => w.setTimeout(r, ms)) };
const tb = d.getElementById("navigator-toolbox");
w.__t.snap = () => {
  const r = el => { const b = el.getBoundingClientRect(); return Math.round(b.x + b.width / 2); };
  const t = w.gBrowser.visibleTabs.find(t => !t.pinned && !t.hasAttribute("zen-essential"));
  const sc = t?.closest("arrowscrollbox")?.scrollbox;
  return { tabIconX: t ? r(t.querySelector(".tab-icon-image")) : null, scrollbarGap: sc ? Math.round(sc.getBoundingClientRect().width - sc.clientWidth) : null, scrollTopMax: sc?.scrollTopMax, toolboxW: Math.round(tb.getBoundingClientRect().width), rootVars: [...d.documentElement.style].filter(p => p.startsWith("--eoh")).length, eoh: d.documentElement.getAttribute("zen-eoh-expanded") };
};
const atStart = w.__t.snap();
await w.__t.sleep(5000);
const after5s = w.__t.snap();
// load the mod now (mod not loaded during the two snapshots above)
const sss = Cc["@mozilla.org/content/style-sheet-service;1"].getService(Ci.nsIStyleSheetService);
const uri = Services.io.newURI("file://" + MOD + "chrome.css");
if (!sss.sheetRegistered(uri, sss.USER_SHEET)) sss.loadAndRegisterSheet(uri, sss.USER_SHEET);
if (!w.__zenExpandOnHover) { const sb = Cu.Sandbox(w, { sandboxPrototype: w, wantXrays: false }); Cu.evalInSandbox(await IOUtils.readUTF8(MOD + "expand-on-hover.uc.js"), sb, "latest", "chrome://browser/content/eoh.uc.js", 1); }
await w.__t.sleep(500);
w.__t.base = { atStart, after5s, modLoaded: w.__t.snap() };
return w.__t.base;
//@move 30 400
const w = Services.wm.getMostRecentWindow("navigator:browser"); await w.__t.sleep(800); return { expanded: w.__t.snap() };
//@move 900 600
const w = Services.wm.getMostRecentWindow("navigator:browser"); await w.__t.sleep(1500); return { collapsedAfterHover: w.__t.snap() };
