// Fail-safe test: simulate a Zen update that stops the overlay from overlapping the page (it
// pushes the page aside instead). The mod must notice, collapse and switch itself off.
// Run after tests/smoke.js in the same browser; restart Zen afterwards (the mod stays off).
//   python3 tests/mn.py 28555 tests/selfcheck.js /tmp/selfcheck
const w = Services.wm.getMostRecentWindow("navigator:browser");
const d = w.document;
const sss = Cc["@mozilla.org/content/style-sheet-service;1"].getService(Ci.nsIStyleSheetService);
// (Selector more specific than the mod's own overlay rule, so it wins.)
const css = ':root[zen-eoh-expanded][zen-sidebar-expanded]:not([a]):not([b]) #navigator-toolbox#navigator-toolbox { margin-right: 0 !important; margin-left: 0 !important; }';
w.__breakUri = Services.io.newURI("data:text/css," + encodeURIComponent(css));
sss.loadAndRegisterSheet(w.__breakUri, sss.USER_SHEET);
w.__errors = [];
return "layout broken on purpose";
//@move 30 400
const w = Services.wm.getMostRecentWindow("navigator:browser"); const d = w.document;
await new Promise(r => w.setTimeout(r, 1500));
const sss = Cc["@mozilla.org/content/style-sheet-service;1"].getService(Ci.nsIStyleSheetService);
sss.unregisterSheet(w.__breakUri, sss.USER_SHEET);
const ok = c => (c ? "PASS" : "FAIL");
return {
  collapsedItself: ok(!d.documentElement.hasAttribute("zen-eoh-expanded") && !d.documentElement.hasAttribute("zen-sidebar-expanded")),
  switchedOff: ok(d.documentElement.hasAttribute("zen-eoh-disabled")),
};
//@move 900 600
//@move 30 400
const w = Services.wm.getMostRecentWindow("navigator:browser"); const d = w.document;
await new Promise(r => w.setTimeout(r, 1200));
return { staysOffUntilRestart: !d.documentElement.hasAttribute("zen-eoh-expanded") ? "PASS" : "FAIL" };
//@move 900 600
