// Collapsed-strip × badge: hidden with the new stylesheet even before the script loads;
// still hidden with the script; back when the mod is switched off.
const MOD = "/home/rishabh/projects/zen-expand-on-hover/";
const w = Services.wm.getMostRecentWindow("navigator:browser");
const d = w.document;
w.__b = { sleep: ms => new Promise(r => w.setTimeout(r, ms)) };
const sss = Cc["@mozilla.org/content/style-sheet-service;1"].getService(Ci.nsIStyleSheetService);
const uri = Services.io.newURI("file://" + MOD + "chrome.css");
if (sss.sheetRegistered(uri, sss.USER_SHEET)) sss.unregisterSheet(uri, sss.USER_SHEET);
sss.loadAndRegisterSheet(uri, sss.USER_SHEET);
w.__b.tab = w.gBrowser.visibleTabs.find(t => !t.pinned && !t.hasAttribute("zen-essential") && t.checkVisibility());
w.__b.badge = () => w.getComputedStyle(w.__b.tab.querySelector(".tab-close-button")).display;
const b = w.__b.tab.getBoundingClientRect();
return { scriptLoaded: !!w.__zenExpandOnHover, rx: Math.round(b.x + b.width / 2), ry: Math.round(b.y + b.height / 2) };
//@move $
const w = Services.wm.getMostRecentWindow("navigator:browser");
await w.__b.sleep(300);
const r = { cssOnly_noScript: w.__b.badge() };
// now load the script (long open delay so the overlay stays closed while we look)
Services.prefs.setStringPref("mod.expand-on-hover.open-delay", "5000");
const sb = Cu.Sandbox(w, { sandboxPrototype: w, wantXrays: false });
Cu.evalInSandbox(await IOUtils.readUTF8("/home/rishabh/projects/zen-expand-on-hover/expand-on-hover.uc.js"), sb, "latest", "chrome://browser/content/eoh.uc.js", 1);
await w.__b.sleep(300);
r.withScript = w.__b.badge();
Services.prefs.setBoolPref("mod.expand-on-hover.enabled", false);
await w.__b.sleep(300);
r.modSwitchedOff = w.__b.badge();
Services.prefs.clearUserPref("mod.expand-on-hover.enabled");
await w.__b.sleep(300);
r.switchedBackOn = w.__b.badge();
Services.prefs.clearUserPref("mod.expand-on-hover.open-delay");
r.expandedDuringTest = w.document.documentElement.getAttribute("zen-eoh-expanded");
return r;
//@move 900 600
