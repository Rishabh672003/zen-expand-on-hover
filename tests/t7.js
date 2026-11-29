// Icons-in-place: every visible favicon (essentials, pinned, normal) must not move when expanding.
const MOD = "/home/rishabh/projects/zen-expand-on-hover/";
const win = Services.wm.getMostRecentWindow("navigator:browser");
const sleep = ms => new Promise(r => win.setTimeout(r, ms));
const d = win.document;
win.__t = win.__t || {};
win.__t.sleep = sleep;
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
await win.gZenWorkspaces.changeWorkspace(win.gZenWorkspaces.getWorkspaces()[0]);
// ensure: 4 essentials, 1 pinned, 3 normal tabs
while (d.querySelectorAll(".tabbrowser-tab[zen-essential]").length < 4) {
  const t = g.addTab("about:about", { triggeringPrincipal: P }); await sleep(300); win.gZenPinnedTabManager.addToEssentials(t); await sleep(300);
}
if (!g.visibleTabs.some(t => t.pinned && !t.hasAttribute("zen-essential"))) { const t = g.addTab("about:robots", { triggeringPrincipal: P }); await sleep(300); g.pinTab(t); }
while (g.visibleTabs.filter(t => !t.pinned).length < 3) { g.addTab("about:mozilla", { triggeringPrincipal: P }); await sleep(300); }
await sleep(800);
win.__t.icons = () => g.visibleTabs.map(t => { const i = t.querySelector(".tab-icon-image"); const b = i.getBoundingClientRect(); return `${t.hasAttribute("zen-essential") ? "E" : t.pinned ? "P" : "T"}@${Math.round(b.x)},${Math.round(b.y)}`; });
win.__t.c = win.__t.icons();
return { collapsed: win.__t.c };
//@shot 7-collapsed
//@move 30 450
const win = Services.wm.getMostRecentWindow("navigator:browser");
await win.__t.sleep(700);
const e = win.__t.icons();
const moved = e.filter((v, i) => v !== win.__t.c[i]);
return { expanded: e, ICONS_STAY_IN_PLACE: moved.length === 0, moved };
//@shot 7-expanded
//@move 900 600
