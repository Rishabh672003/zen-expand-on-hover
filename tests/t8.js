// Icons-in-place on a layout like the user's: 2 essentials, a folder holding a pinned tab,
// the New Tab button and normal tabs. Every row's icon must keep its collapsed x AND y.
const MOD = "/home/rishabh/projects/zen-expand-on-hover/";
const win = Services.wm.getMostRecentWindow("navigator:browser");
const d = win.document;
win.__t = win.__t || {};
win.__t.sleep = ms => new Promise(r => win.setTimeout(r, ms));
const sss = Cc["@mozilla.org/content/style-sheet-service;1"].getService(Ci.nsIStyleSheetService);
const uri = Services.io.newURI("file://" + MOD + "chrome.css");
if (sss.sheetRegistered(uri, sss.USER_SHEET)) sss.unregisterSheet(uri, sss.USER_SHEET);
sss.loadAndRegisterSheet(uri, sss.USER_SHEET);
if (!win.__zenExpandOnHover) {
  const sb = Cu.Sandbox(win, { sandboxPrototype: win, wantXrays: false });
  Cu.evalInSandbox(await IOUtils.readUTF8(MOD + "expand-on-hover.uc.js"), sb, "latest", "chrome://browser/content/eoh.uc.js", 1);
}
const g = win.gBrowser;
const P = Services.scriptSecurityManager.getSystemPrincipal();
const mk = u => g.addTab(u, { triggeringPrincipal: P });
if (!d.querySelector("zen-folder")) {
  const e1 = mk("about:robots"), e2 = mk("about:logo"); await win.__t.sleep(500);
  win.gZenPinnedTabManager.addToEssentials(e1); win.gZenPinnedTabManager.addToEssentials(e2); await win.__t.sleep(500);
  const f1 = mk("about:mozilla"); await win.__t.sleep(400);
  win.gZenFolders.createFolder([f1], { renameFolder: false, label: "zen basics" }); await win.__t.sleep(600);
  for (const u of ["about:preferences", "about:preferences", "about:preferences", "about:license", "about:credits", "about:rights", "about:support"]) mk(u);
  await win.__t.sleep(1500);
}
win.__t.rows = () => {
  const tb = d.getElementById("navigator-toolbox");
  // icon centres (what the user sees), not box edges: some boxes change padding when expanded
  const r = el => { const b = el.getBoundingClientRect(); return `${Math.round(b.x + b.width / 2)},${Math.round(b.y + b.height / 2)}`; };
  const onStrip = el => { const b = el.getBoundingClientRect(); return el.checkVisibility() && b.width > 0 && b.x >= 0 && b.x < 60; };
  const out = [];
  for (const t of g.visibleTabs) { const i = t.querySelector(".tab-icon-image"); if (i && onStrip(i)) out.push((t.hasAttribute("zen-essential") ? "E" : t.closest("zen-folder") ? "F-child" : t.pinned ? "P" : "T") + "@" + r(i)); }
  for (const f of tb.querySelectorAll("zen-folder > .tab-group-label-container > .tab-group-folder-icon")) if (onStrip(f)) out.push("Folder@" + r(f));
  for (const n of tb.querySelectorAll("#tabs-newtab-button > .toolbarbutton-icon")) if (onStrip(n)) out.push("NewTab@" + r(n));
  for (const n of tb.querySelectorAll(".zen-current-workspace-indicator-icon")) if (onStrip(n)) out.push("SpaceIcon@" + r(n));
  return out;
};
// make sure a previous run's hover has fully collapsed before measuring the collapsed layout
for (let i = 0; i < 30 && d.documentElement.hasAttribute("zen-eoh-expanded"); i++) await win.__t.sleep(100);
await win.__t.sleep(300);
win.__t.c8 = win.__t.rows();
return { collapsed: win.__t.c8 };
//@shot t8-collapsed
//@move 30 300
const win = Services.wm.getMostRecentWindow("navigator:browser");
await win.__t.sleep(700);
const e = win.__t.rows();
const moved = e.filter(x => !win.__t.c8.includes(x));
return { expanded: e, ALL_ROWS_STAY: moved.length === 0 && e.length === win.__t.c8.length, moved };
//@shot t8-expanded
//@move 900 600
