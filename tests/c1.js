// Main-thread cost of opening: with vs without the per-label fade animations (~100 tabs).
// Measures: number of animations started, worst frame, and total main-thread time in
// style/layout/display-list work (profiler markers) during the open.
const MOD = "/home/rishabh/projects/zen-expand-on-hover/";
const w = Services.wm.getMostRecentWindow("navigator:browser");
const d = w.document;
const g = w.gBrowser;
w.__p = { sleep: ms => new Promise(r => w.setTimeout(r, ms)) };
const sss = Cc["@mozilla.org/content/style-sheet-service;1"].getService(Ci.nsIStyleSheetService);
const uri = Services.io.newURI("file://" + MOD + "chrome.css");
if (sss.sheetRegistered(uri, sss.USER_SHEET)) sss.unregisterSheet(uri, sss.USER_SHEET);
sss.loadAndRegisterSheet(uri, sss.USER_SHEET);
if (!w.__zenExpandOnHover) { const sb = Cu.Sandbox(w, { sandboxPrototype: w, wantXrays: false }); Cu.evalInSandbox(await IOUtils.readUTF8(MOD + "expand-on-hover.uc.js"), sb, "latest", "chrome://browser/content/eoh.uc.js", 1); }
const P = Services.scriptSecurityManager.getSystemPrincipal();
while (g.visibleTabs.length < 100) g.addTab("about:blank", { triggeringPrincipal: P, skipAnimation: true });
await w.__p.sleep(1500);
w.__p.noFade = Services.io.newURI("data:text/css," + encodeURIComponent(":root[zen-eoh-expanded][zen-sidebar-expanded]:not([zen-compact-mode='true'],#a,#b) #navigator-toolbox :is(.tab-label-container,.zen-current-workspace-indicator-name,#tabs-newtab-button>.toolbarbutton-text,.zen-workspace-close-unpinned-tabs-button,.tab-group-label-container){animation:none!important}"));
w.__p.measure = async () => {
  Services.profiler.StartProfiler(1 << 22, 1, ["nostacksampling"], ["GeckoMain"]);
  const frames = []; let last = w.performance.now(); const end = last + 700; let maxAnims = 0;
  await new Promise(res => { const f = now => { frames.push(now - last); last = now; maxAnims = Math.max(maxAnims, d.getAnimations().length); now < end ? w.requestAnimationFrame(f) : res(); }; w.requestAnimationFrame(f); });
  const p = await Services.profiler.getProfileDataAsync(); Services.profiler.StopProfiler();
  const th = p.threads.find(t => t.name === "GeckoMain"); const S = th.stringTable, sch = th.markers.schema;
  // interval markers come as start/end pairs (phase 2/3) or complete (phase 1)
  const open = {}; let ms = 0;
  for (const row of th.markers.data) {
    const name = S[row[sch.name]]; if (!/^(Styles|Reflow|DisplayList|Paint|RefreshDriverTick)/.test(name)) continue;
    const ph = row[sch.phase], s = row[sch.startTime], e = row[sch.endTime];
    if (ph === 1 && e > s && name === "RefreshDriverTick") ms += e - s;
  }
  return { animations: maxAnims, worstFrameMs: Math.round(Math.max(...frames.slice(1))), refreshDriverMs: Math.round(ms) };
};
w.__p.R = { withFade: [], noFade: [] };
return g.visibleTabs.length;
//@move 900 600
const w = Services.wm.getMostRecentWindow("navigator:browser"); await w.__p.sleep(500); w.__p.m = w.__p.measure(); return 0;
//@move 30 400
const w = Services.wm.getMostRecentWindow("navigator:browser"); w.__p.R.withFade.push(await w.__p.m); return 0;
//@move 900 600
const w = Services.wm.getMostRecentWindow("navigator:browser"); await w.__p.sleep(500); w.__p.m = w.__p.measure(); return 0;
//@move 30 400
const w = Services.wm.getMostRecentWindow("navigator:browser"); w.__p.R.withFade.push(await w.__p.m);
const sss = Cc["@mozilla.org/content/style-sheet-service;1"].getService(Ci.nsIStyleSheetService); sss.loadAndRegisterSheet(w.__p.noFade, sss.USER_SHEET); return 0;
//@move 900 600
const w = Services.wm.getMostRecentWindow("navigator:browser"); await w.__p.sleep(500); w.__p.m = w.__p.measure(); return 0;
//@move 30 400
const w = Services.wm.getMostRecentWindow("navigator:browser"); w.__p.R.noFade.push(await w.__p.m); return 0;
//@move 900 600
const w = Services.wm.getMostRecentWindow("navigator:browser"); await w.__p.sleep(500); w.__p.m = w.__p.measure(); return 0;
//@move 30 400
const w = Services.wm.getMostRecentWindow("navigator:browser"); w.__p.R.noFade.push(await w.__p.m);
const sss = Cc["@mozilla.org/content/style-sheet-service;1"].getService(Ci.nsIStyleSheetService); sss.unregisterSheet(w.__p.noFade, sss.USER_SHEET);
return w.__p.R;
//@move 900 600
