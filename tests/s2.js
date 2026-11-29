// Mod loaded by Sine (no injection here): verify script + CSS are live, then hover.
const win = Services.wm.getMostRecentWindow("navigator:browser");
const d = win.document;
const sleep = ms => new Promise(r => win.setTimeout(r, ms));
win.__s = { sleep };
const g = win.gBrowser;
const P = Services.scriptSecurityManager.getSystemPrincipal();
if (g.visibleTabs.length < 4) { for (const u of ["about:robots", "about:mozilla", "about:license"]) g.addTab(u, { triggeringPrincipal: P }); await sleep(600); g.pinTab(g.visibleTabs[1]); win.gZenPinnedTabManager.addToEssentials(g.visibleTabs[2]); await sleep(600); }
const sheets = [...d.styleSheets].map(s => s.href || "").filter(h => /sine/i.test(h));
win.__s.icons = () => g.visibleTabs.map(t => { const b = t.querySelector(".tab-icon-image").getBoundingClientRect(); return `${Math.round(b.x)},${Math.round(b.y)}`; }).join(" ");
win.__s.info = () => { const tb = d.getElementById("navigator-toolbox").getBoundingClientRect(); const c = d.getElementById("zen-appcontent-wrapper").getBoundingClientRect(); return { tb: [tb.x, tb.y, tb.width].map(Math.round), contentW: Math.round(c.width), eoh: d.documentElement.getAttribute("zen-eoh-expanded"), z: win.getComputedStyle(d.getElementById("navigator-toolbox")).zIndex }; };
win.__s.c = win.__s.icons();
return { scriptLoadedBySine: win.__zenExpandOnHover === true, sineSheets: sheets, collapsed: win.__s.info() };
//@move 30 300
const win = Services.wm.getMostRecentWindow("navigator:browser");
await win.__s.sleep(700);
return { expanded: win.__s.info(), iconsStayInPlace: win.__s.icons() === win.__s.c };
//@shot sine-expanded
//@move 900 600
const win = Services.wm.getMostRecentWindow("navigator:browser");
await win.__s.sleep(700);
return { collapsedAgain: win.__s.info() };
