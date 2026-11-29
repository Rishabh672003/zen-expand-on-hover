// Performance: hover expand/collapse vs Zen's native sidebar toggle, with ~100 tabs.
// Measures chrome reflows (count + ms, via nsIReflowObserver), web-content resizes
// (ResizeObserver on the selected <browser>), and frame times during the transition.
const win = Services.wm.getMostRecentWindow("navigator:browser");
const g = win.gBrowser;
const P = Services.scriptSecurityManager.getSystemPrincipal();
while (g.visibleTabs.length < 100) g.addTab("about:blank", { triggeringPrincipal: P, skipAnimation: true });
await win.__t.sleep(1500);
const m = win.__t.m = { reflows: 0, reflowMs: 0, resizes: 0, frames: [] };
const obs = {
  reflow(s, e) { m.reflows++; m.reflowMs += e - s; },
  reflowInterruptible(s, e) { m.reflows++; m.reflowMs += e - s; },
  QueryInterface: ChromeUtils.generateQI(["nsIReflowObserver", "nsISupportsWeakReference"]),
};
win.__t.obs = obs;
win.docShell.addWeakReflowObserver(obs);
let first = true;
new win.ResizeObserver(() => { if (first) { first = false; return; } m.resizes++; }).observe(g.selectedBrowser);
win.__t.reset = () => { m.reflows = 0; m.reflowMs = 0; m.resizes = 0; m.frames = []; };
win.__t.frames = ms => new Promise(res => { let last = win.performance.now(); const end = last + ms; const f = now => { m.frames.push(now - last); last = now; now < end ? win.requestAnimationFrame(f) : res(); }; win.requestAnimationFrame(f); });
win.__t.snap = () => ({ reflows: m.reflows, reflowMs: +m.reflowMs.toFixed(2), contentResizes: m.resizes, maxFrameMs: +Math.max(0, ...m.frames.slice(1)).toFixed(1), frames: m.frames.length });
win.__t.res = { hover: [], native: [] };
// idle: pointer resting over the page for 1s with the mod loaded -> should do nothing
win.__t.reset();
await win.__t.sleep(1000);
return { tabs: g.visibleTabs.length, idle: win.__t.snap() };
//@move 900 600
const win = Services.wm.getMostRecentWindow("navigator:browser"); win.__t.reset(); return 0;
//@move 30 450
const win = Services.wm.getMostRecentWindow("navigator:browser"); await win.__t.frames(700); win.__t.res.hover.push({ open: win.__t.snap(), state: win.document.documentElement.getAttribute("zen-eoh-expanded") }); win.__t.reset(); return 0;
//@move 900 600
const win = Services.wm.getMostRecentWindow("navigator:browser"); await win.__t.frames(700); win.__t.res.hover.at(-1).close = win.__t.snap(); win.__t.reset(); return 0;
//@move 30 450
const win = Services.wm.getMostRecentWindow("navigator:browser"); await win.__t.frames(700); win.__t.res.hover.push({ open: win.__t.snap(), state: win.document.documentElement.getAttribute("zen-eoh-expanded") }); win.__t.reset(); return 0;
//@move 900 600
const win = Services.wm.getMostRecentWindow("navigator:browser"); await win.__t.frames(700); win.__t.res.hover.at(-1).close = win.__t.snap(); win.__t.reset(); return 0;
//@move 30 450
const win = Services.wm.getMostRecentWindow("navigator:browser"); await win.__t.frames(700); win.__t.res.hover.push({ open: win.__t.snap(), state: win.document.documentElement.getAttribute("zen-eoh-expanded") }); win.__t.reset(); return 0;
//@move 900 600
const win = Services.wm.getMostRecentWindow("navigator:browser"); await win.__t.frames(700); win.__t.res.hover.at(-1).close = win.__t.snap();
// Baseline: Zen's own toggle (what users do today with the sidebar button), pointer away.
for (let i = 0; i < 3; i++) {
  win.__t.reset(); Services.prefs.setBoolPref("zen.view.sidebar-expanded", true); await win.__t.frames(700); const open = win.__t.snap();
  win.__t.reset(); Services.prefs.setBoolPref("zen.view.sidebar-expanded", false); await win.__t.frames(700);
  win.__t.res.native.push({ open, close: win.__t.snap() });
}
return win.__t.res;
