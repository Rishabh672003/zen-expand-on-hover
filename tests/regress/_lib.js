// Shared first step for every tests/regress/*.js test (tests/run.py prepends it).
// Loads the mod from __MOD__ and puts helpers on window.T. Each later step starts with:
//   const T = Services.wm.getMostRecentWindow("navigator:browser").T, { w, d, g } = T;
const w = Services.wm.getMostRecentWindow("navigator:browser");
const d = w.document, g = w.gBrowser;
const MOD = "__MOD__";
const sleep = ms => new Promise(r => w.setTimeout(r, ms));
// Wait for Zen to finish its startup (workspaces, sidebar) before touching anything.
for (let i = 0; i < 100 && !(w.gZenWorkspaces?.activeWorkspace && d.getElementById("navigator-toolbox")); i++) await sleep(100);
// Start collapsed. In --real mode Sine already loaded the mod (run.py put __MOD__'s files in its
// copy), so the script is skipped and the sheet registered twice with the same rules.
Services.prefs.setBoolPref("zen.view.sidebar-expanded", false);
const sss = Cc["@mozilla.org/content/style-sheet-service;1"].getService(Ci.nsIStyleSheetService);
const uri = Services.io.newURI("file://" + MOD + "chrome.css");
if (!sss.sheetRegistered(uri, sss.USER_SHEET)) sss.loadAndRegisterSheet(uri, sss.USER_SHEET);
if (!w.__zenExpandOnHover) {
  const sb = Cu.Sandbox(w, { sandboxPrototype: w, wantXrays: false });
  Cu.evalInSandbox(await IOUtils.readUTF8(MOD + "expand-on-hover.uc.js"), sb, "latest", "chrome://browser/content/expand-on-hover.uc.js", 1);
}
const sys = Services.scriptSecurityManager.getSystemPrincipal();
const T = w.T = {
  w, d, g, sleep, MOD, results: {},
  rect: e => { const r = e.getBoundingClientRect(); return { x: r.x, y: r.y, w: r.width, h: r.height, r: r.right, b: r.bottom, cx: r.x + r.width / 2, cy: r.y + r.height / 2 }; },
  // Record a check. The runner fails the test if any check is false.
  check(name, ok, detail) { T.results[name] = (ok ? "PASS" : "FAIL") + (detail === undefined ? "" : " " + JSON.stringify(detail)); return ok; },
  addTabs(n, url = "about:blank") { const out = []; for (let i = 0; i < n; i++) out.push(g.addTab(url, { triggeringPrincipal: sys })); return out; },
  expanded: () => d.documentElement.hasAttribute("zen-eoh-expanded"),
  toolbox: () => d.getElementById("navigator-toolbox"),
  // The "+ New Tab" row of the active space.
  plusRow: () => [...d.querySelectorAll("#tabbrowser-arrowscrollbox-periphery")].find(e => e.checkVisibility()),
  // Normal (unpinned, not in a folder) tabs of the active space that are rendered.
  looseTabs: () => g.visibleTabs.filter(t => !t.pinned && !t.closest("zen-folder") && t.checkVisibility()),
  // Pixels of the window as drawn on screen: [[r,g,b,a], ...] row by row, for a rect in CSS px.
  async pixels(x, y, wd = 1, ht = 1) {
    const s = w.devicePixelRatio;
    const bmp = await w.browsingContext.currentWindowGlobal.drawSnapshot(new w.DOMRect(x, y, wd, ht), s, "magenta");
    const c = new w.OffscreenCanvas(bmp.width, bmp.height), ctx = c.getContext("2d");
    ctx.drawImage(bmp, 0, 0);
    const data = ctx.getImageData(0, 0, bmp.width, bmp.height).data, out = [];
    for (let i = 0; i < data.length; i += 4) out.push([data[i], data[i + 1], data[i + 2], data[i + 3]]);
    return out;
  },
  same: (a, b, tol = 3) => a.every((v, i) => Math.abs(v - b[i]) <= tol),
  // Fake a playing media card: headless Zen has no audio output, so Zen never shows its own.
  fakeMedia() {
    const bar = d.getElementById("zen-media-controls-toolbar");
    if (!bar.querySelector(".zen-media-card")) {
      const tpl = d.getElementById("zen-media-card-template");
      bar.append(tpl.content ? tpl.content.cloneNode(true) : tpl.firstElementChild.cloneNode(true));
    }
    bar.querySelector(".zen-media-card").hidden = false;
    bar.hidden = false;
  },
};
await sleep(1000);
return { zen: AppConstants.MOZ_APP_VERSION_DISPLAY, modLoaded: !!w.__zenExpandOnHover, sidebarExpanded: d.documentElement.getAttribute("zen-sidebar-expanded") };
//@move 900 400
