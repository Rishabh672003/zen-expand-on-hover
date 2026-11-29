// Sync-flush count per scenario, pointer resting on the sidebar in all cases.
const w = Services.wm.getMostRecentWindow("navigator:browser");
w.__t.count = async (ms) => {
  Services.profiler.StartProfiler(1 << 23, 1, ["nostacksampling"], ["GeckoMain"]);
  w.__t.reset();
  await w.__t.frames(ms);
  const p = await Services.profiler.getProfileDataAsync();
  Services.profiler.StopProfiler();
  const th = p.threads.find(t => t.name === "GeckoMain");
  const S = th.stringTable, sch = th.markers.schema;
  let sync = 0;
  for (const row of th.markers.data) if (S[row[sch.name]] === "Reflow (sync)") sync++;
  return { syncFlushMarkers: sync, realReflows: w.__t.m.reflows, reflowMs: +w.__t.m.reflowMs.toFixed(1), topFrames: w.__t.chromeTop() };
};
w.__t.P = {};
Services.prefs.setBoolPref("mod.expand-on-hover.enabled", false);
return 1;
//@move 30 450
// A) mod disabled, pointer resting on collapsed sidebar
const w = Services.wm.getMostRecentWindow("navigator:browser");
await w.__t.sleep(300);
w.__t.P.restingCollapsed = await w.__t.count(800);
// B) native toggle with pointer on the sidebar
const c = w.__t.count(900); w.setTimeout(() => Services.prefs.setBoolPref("zen.view.sidebar-expanded", true), 100);
w.__t.P.nativeOpenPointerOnSidebar = await c;
w.__t.P.restingExpandedNative = await w.__t.count(800);
const c2 = w.__t.count(900); w.setTimeout(() => Services.prefs.setBoolPref("zen.view.sidebar-expanded", false), 100);
w.__t.P.nativeClosePointerOnSidebar = await c2;
Services.prefs.setBoolPref("mod.expand-on-hover.enabled", true);
return 0;
//@move 900 600
const w = Services.wm.getMostRecentWindow("navigator:browser"); await w.__t.sleep(500); w.__t.cP = w.__t.count(900); return 0;
//@move 30 450
const w = Services.wm.getMostRecentWindow("navigator:browser");
w.__t.P.hoverOpen = await w.__t.cP;
w.__t.P.restingExpandedHover = await w.__t.count(800);
Services.prefs.setBoolPref("mod.expand-on-hover.disable-animation", true);
return 0;
//@move 900 600
const w = Services.wm.getMostRecentWindow("navigator:browser"); await w.__t.sleep(600); w.__t.cP = w.__t.count(900); return 0;
//@move 30 450
const w = Services.wm.getMostRecentWindow("navigator:browser");
w.__t.P.hoverOpenNoAnimation = await w.__t.cP;
Services.prefs.setBoolPref("mod.expand-on-hover.disable-animation", false);
return w.__t.P;
//@move 900 600
