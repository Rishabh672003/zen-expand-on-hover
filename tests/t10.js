// Width setting (default 260 / Zen's saved width) and animation-duration setting (50ms).
const w = Services.wm.getMostRecentWindow("navigator:browser");
const d = w.document;
const tb = d.getElementById("navigator-toolbox");
w.__t.timing = name => { const a = d.getAnimations().find(x => x.animationName === name); return a ? Math.round(a.effect.getComputedTiming().duration) : null; };
w.__t.R10 = {};
for (const p of ["width", "animation-duration"]) Services.prefs.clearUserPref("mod.expand-on-hover." + p);
w.__t.c10 = w.__t.rows ? w.__t.rows() : null;
return { contentW: Math.round(d.getElementById("zen-appcontent-wrapper").getBoundingClientRect().width) };
//@move 30 330
const w = Services.wm.getMostRecentWindow("navigator:browser");
const d = w.document;
await w.__t.sleep(240);
w.__t.R10.defaultOpenMs = w.__t.timing("eoh-edge-in");
w.__t.R10.defaultFadeMs = (() => { const a = d.getAnimations().find(x => x.animationName === "eoh-fade-in"); return a ? [Math.round(a.effect.getComputedTiming().duration), Math.round(a.effect.getComputedTiming().delay)] : null; })();
await w.__t.sleep(500);
w.__t.R10.defaultWidth = Math.round(d.getElementById("navigator-toolbox").getBoundingClientRect().width);
w.__t.R10.contentW = Math.round(d.getElementById("zen-appcontent-wrapper").getBoundingClientRect().width);
if (w.__t.rows) { const e = w.__t.rows(); w.__t.R10.iconsStayAt260 = e.every(x => w.__t.c10.includes(x)) && e.length === w.__t.c10.length; }
Services.prefs.setStringPref("mod.expand-on-hover.width", "saved");
Services.prefs.setStringPref("mod.expand-on-hover.animation-duration", "50");
return 0;
//@move 900 600
const w = Services.wm.getMostRecentWindow("navigator:browser");
const d = w.document;
await w.__t.sleep(205);
w.__t.R10.close50Ms = w.__t.timing("eoh-edge-out");
await w.__t.sleep(400);
return 0;
//@move 30 330
const w = Services.wm.getMostRecentWindow("navigator:browser");
const d = w.document;
await w.__t.sleep(215);
w.__t.R10.open50Ms = w.__t.timing("eoh-edge-in");
await w.__t.sleep(500);
w.__t.R10.savedWidth = Math.round(d.getElementById("navigator-toolbox").getBoundingClientRect().width);
for (const p of ["width", "animation-duration"]) Services.prefs.clearUserPref("mod.expand-on-hover." + p);
return w.__t.R10;
//@move 900 600
