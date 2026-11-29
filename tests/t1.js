const MOD = "/home/rishabh/projects/zen-expand-on-hover/";
const win = Services.wm.getMostRecentWindow("navigator:browser");
const sleep = ms => new Promise(r => win.setTimeout(r, ms));
win.__t = { sleep };
const sss = Cc["@mozilla.org/content/style-sheet-service;1"].getService(Ci.nsIStyleSheetService);
const uri = Services.io.newURI("file://" + MOD + "chrome.css");
if (!sss.sheetRegistered(uri, sss.USER_SHEET)) sss.loadAndRegisterSheet(uri, sss.USER_SHEET);
const src = await IOUtils.readUTF8(MOD + "expand-on-hover.uc.js");
const sb = Cu.Sandbox(win, { sandboxPrototype: win, wantXrays: false });
Cu.evalInSandbox(src, sb, "latest", "chrome://browser/content/expand-on-hover.uc.js", 1);
const g = win.gBrowser;
for (const u of ["about:robots", "about:mozilla", "about:license", "about:logo", "about:credits"]) g.addTab(u, { triggeringPrincipal: Services.scriptSecurityManager.getSystemPrincipal() });
await sleep(800);
g.pinTab(g.tabs[1]);
win.gZenPinnedTabManager.addToEssentials(g.tabs[2]);
await sleep(800);
const d = win.document;
const info = () => {
  const tb = d.getElementById("navigator-toolbox").getBoundingClientRect();
  const c = d.getElementById("zen-appcontent-wrapper").getBoundingClientRect();
  const nav = d.getElementById("nav-bar").getBoundingClientRect();
  const firstTab = g.visibleTabs.find(t => !t.pinned)?.getBoundingClientRect();
  return { tb: [tb.x, tb.y, tb.width, tb.height].map(Math.round), content: [c.x, c.width].map(Math.round), nav: [nav.x, nav.y, nav.width].map(Math.round), tabY: Math.round(firstTab?.y), eoh: d.documentElement.getAttribute("zen-eoh-expanded"), zen: d.documentElement.getAttribute("zen-sidebar-expanded") };
};
win.__t.info = info;
return { inited: win.__zenExpandOnHover, right: d.documentElement.getAttribute("zen-right-side"), reversed: d.documentElement.getAttribute("zen-window-buttons-reversed"), ...info() };
//@shot 1-collapsed
//@move 30 400
const win = Services.wm.getMostRecentWindow("navigator:browser");
await win.__t.sleep(80);
const early = win.__t.info();
await win.__t.sleep(500);
return { early: early.eoh, after: win.__t.info() };
//@shot 2-expanded
//@move 900 400
const win = Services.wm.getMostRecentWindow("navigator:browser");
await win.__t.sleep(120);
const mid = win.__t.info().eoh;
await win.__t.sleep(600);
return { duringCloseDelay: mid, after: win.__t.info() };
//@shot 3-collapsed-again
