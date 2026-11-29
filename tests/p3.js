// Web-page impact: a page in the content process runs a rAF loop and records its own frame
// count, long frames (>50ms), resize events and viewport width. It reports via document.title,
// which chrome reads. Compared: 3 hover open/close cycles vs 3 native Zen toggles.
// Chrome frames are recorded with the loop already running before each action (fair baseline).
const win = Services.wm.getMostRecentWindow("navigator:browser");
const g = win.gBrowser;
const page = `<!doctype html><body style="margin:0;font:14px sans-serif"><div id=b style="height:3000px;background:linear-gradient(#fafafa,#ddd)">perf page</div><script>
let frames=0,long=0,resizes=0,last=performance.now();
addEventListener('resize',()=>resizes++);
function f(now){frames++; if(now-last>50) long++; last=now; requestAnimationFrame(f);}
requestAnimationFrame(f);
setInterval(()=>{document.title=JSON.stringify({frames,long,resizes,w:innerWidth})},100);
<\/script>`;
const tab = g.addTab("data:text/html," + encodeURIComponent(page), { triggeringPrincipal: Services.scriptSecurityManager.getSystemPrincipal() });
g.selectedTab = tab;
await win.__t.sleep(1500);
win.__t.page = () => { try { return JSON.parse(g.selectedBrowser.contentTitle); } catch { return null; } };
win.__t.diff = (a, b) => ({ contentFrames: b.frames - a.frames, contentLongFrames: b.long - a.long, contentResizes: b.resizes - a.resizes, viewportWidth: `${a.w}->${b.w}` });
win.__t.chromeTop = () => win.__t.m.frames.slice(1).sort((x, y) => y - x).slice(0, 2).map(Math.round);
win.__t.R = { hover: [], native: [] };
win.__t.reset();
return win.__t.page();
//@move 900 600
const w = Services.wm.getMostRecentWindow("navigator:browser"); w.__t.p0 = w.__t.page(); w.__t.reset(); return 0;
//@move 30 450
const w = Services.wm.getMostRecentWindow("navigator:browser"); await w.__t.frames(800); w.__t.r = { open: { ...w.__t.diff(w.__t.p0, w.__t.page()), chromeReflowMs: +w.__t.m.reflowMs.toFixed(1), chromeTopFrames: w.__t.chromeTop() } }; w.__t.p0 = w.__t.page(); w.__t.reset(); return 0;
//@move 900 600
const w = Services.wm.getMostRecentWindow("navigator:browser"); await w.__t.frames(800); w.__t.r.close = { ...w.__t.diff(w.__t.p0, w.__t.page()), chromeReflowMs: +w.__t.m.reflowMs.toFixed(1), chromeTopFrames: w.__t.chromeTop() }; w.__t.R.hover.push(w.__t.r); w.__t.p0 = w.__t.page(); w.__t.reset(); return 0;
//@move 30 450
const w = Services.wm.getMostRecentWindow("navigator:browser"); await w.__t.frames(800); w.__t.r = { open: { ...w.__t.diff(w.__t.p0, w.__t.page()), chromeReflowMs: +w.__t.m.reflowMs.toFixed(1), chromeTopFrames: w.__t.chromeTop() } }; w.__t.p0 = w.__t.page(); w.__t.reset(); return 0;
//@move 900 600
const w = Services.wm.getMostRecentWindow("navigator:browser"); await w.__t.frames(800); w.__t.r.close = { ...w.__t.diff(w.__t.p0, w.__t.page()), chromeReflowMs: +w.__t.m.reflowMs.toFixed(1), chromeTopFrames: w.__t.chromeTop() }; w.__t.R.hover.push(w.__t.r); w.__t.p0 = w.__t.page(); w.__t.reset(); return 0;
//@move 30 450
const w = Services.wm.getMostRecentWindow("navigator:browser"); await w.__t.frames(800); w.__t.r = { open: { ...w.__t.diff(w.__t.p0, w.__t.page()), chromeReflowMs: +w.__t.m.reflowMs.toFixed(1), chromeTopFrames: w.__t.chromeTop() } }; w.__t.p0 = w.__t.page(); w.__t.reset(); return 0;
//@move 900 600
const w = Services.wm.getMostRecentWindow("navigator:browser"); await w.__t.frames(800); w.__t.r.close = { ...w.__t.diff(w.__t.p0, w.__t.page()), chromeReflowMs: +w.__t.m.reflowMs.toFixed(1), chromeTopFrames: w.__t.chromeTop() }; w.__t.R.hover.push(w.__t.r);
// Native Zen toggle, frame loop started BEFORE the toggle so its layout frame is counted.
for (let i = 0; i < 3; i++) {
  const r = {};
  for (const [k, v] of [["open", true], ["close", false]]) {
    const p0 = w.__t.page(); w.__t.reset();
    const fr = w.__t.frames(800);
    w.setTimeout(() => Services.prefs.setBoolPref("zen.view.sidebar-expanded", v), 100);
    await fr; await w.__t.sleep(150);
    r[k] = { ...w.__t.diff(p0, w.__t.page()), chromeReflowMs: +w.__t.m.reflowMs.toFixed(1), chromeTopFrames: w.__t.chromeTop() };
  }
  w.__t.R.native.push(r);
}
// Idle with the mod loaded and pointer on the page: 2s
const p0 = w.__t.page(); w.__t.reset(); await w.__t.frames(2000);
w.__t.R.idle2s = { ...w.__t.diff(p0, w.__t.page()), chromeReflows: w.__t.m.reflows };
return w.__t.R;
