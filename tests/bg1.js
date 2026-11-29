// Collapsed strip: highlight backgrounds of the current tab and essentials vs the strip edges.
const w = Services.wm.getMostRecentWindow("navigator:browser");
const d = w.document;
const sss = Cc["@mozilla.org/content/style-sheet-service;1"].getService(Ci.nsIStyleSheetService);
for (const [dir, js, name] of [["/home/rishabh/projects/zen-firefox-themes/", "firefox-themes.uc.js", "__zenFirefoxThemes"], ["/home/rishabh/projects/zen-expand-on-hover/", "expand-on-hover.uc.js", "__zenExpandOnHover"]]) { const uri = Services.io.newURI("file://" + dir + "chrome.css"); if (sss.sheetRegistered(uri, sss.USER_SHEET)) sss.unregisterSheet(uri, sss.USER_SHEET); sss.loadAndRegisterSheet(uri, sss.USER_SHEET); if (!w[name]) { const sb = Cu.Sandbox(w, { sandboxPrototype: w, wantXrays: false }); Cu.evalInSandbox(await IOUtils.readUTF8(dir + js), sb, "latest", "chrome://browser/content/" + js, 1); } }
await new Promise(r => w.setTimeout(r, 1200));
const strip = d.getElementById("navigator-toolbox").getBoundingClientRect();
const r = e => { const b = e.getBoundingClientRect(); return `x ${Math.round(b.x)}-${Math.round(b.right)} (left gap ${Math.round(b.x - strip.x)}, right gap ${Math.round(strip.right - b.right)}) y ${Math.round(b.y)}-${Math.round(b.bottom)} h${Math.round(b.height)}`; };
const ess = [...d.querySelectorAll(".tabbrowser-tab[zen-essential]")].find(t => t.checkVisibility());
const sel = w.gBrowser.selectedTab;
return { strip: `${Math.round(strip.x)}-${Math.round(strip.right)}`, essentialTab: r(ess), essentialBg: r(ess.querySelector(".tab-background")), currentTab: r(sel), currentTabBg: r(sel.querySelector(".tab-background")), clip: w.getComputedStyle(sel.querySelector(".tab-background")).clipPath };
//@shot bg-collapsed
