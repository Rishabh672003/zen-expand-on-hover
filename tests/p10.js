// Native Zen toggle, pointer resting on the sidebar, mod disabled: 3 reps (fair baseline).
const w = Services.wm.getMostRecentWindow("navigator:browser");
Services.prefs.setBoolPref("mod.expand-on-hover.enabled", false);
return 1;
//@move 30 450
const w = Services.wm.getMostRecentWindow("navigator:browser");
const out = [];
for (let i = 0; i < 3; i++) {
  await w.__t.sleep(400);
  const c = w.__t.count(900); w.setTimeout(() => Services.prefs.setBoolPref("zen.view.sidebar-expanded", true), 100);
  const o = await c;
  await w.__t.sleep(300);
  const c2 = w.__t.count(900); w.setTimeout(() => Services.prefs.setBoolPref("zen.view.sidebar-expanded", false), 100);
  const cl = await c2;
  out.push({ open: `${o.topFrames[0]}ms/${o.reflowMs}ms`, close: `${cl.topFrames[0]}ms/${cl.reflowMs}ms` });
}
Services.prefs.setBoolPref("mod.expand-on-hover.enabled", true);
return out;
//@move 900 600
