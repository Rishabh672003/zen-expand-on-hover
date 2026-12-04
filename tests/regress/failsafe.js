// A Zen update that makes the overlay push the page aside instead of covering it: the mod must
// notice, collapse and switch itself off until restart.
const T = Services.wm.getMostRecentWindow("navigator:browser").T, { w } = T;
const sss = Cc["@mozilla.org/content/style-sheet-service;1"].getService(Ci.nsIStyleSheetService);
// More specific than the mod's own overlay rule, so it wins.
const css = ':root[zen-eoh-expanded][zen-sidebar-expanded]:not([a]):not([b]) #navigator-toolbox#navigator-toolbox { margin-right: 0 !important; margin-left: 0 !important; }';
T.breakUri = Services.io.newURI("data:text/css," + encodeURIComponent(css));
sss.loadAndRegisterSheet(T.breakUri, sss.USER_SHEET);
return "layout broken on purpose";
//@move 30 400
const T = Services.wm.getMostRecentWindow("navigator:browser").T, { d } = T;
await T.sleep(1500);
const sss = Cc["@mozilla.org/content/style-sheet-service;1"].getService(Ci.nsIStyleSheetService);
sss.unregisterSheet(T.breakUri, sss.USER_SHEET);
T.check("collapsed itself", !T.expanded() && !d.documentElement.hasAttribute("zen-sidebar-expanded"));
T.check("switched itself off", d.documentElement.hasAttribute("zen-eoh-disabled"));
const toast = [...d.querySelectorAll("#zen-toast-container .zen-toast")].find(t => t._messageId === "zen-eoh-switched-off");
const text = toast && [...toast.querySelectorAll("label")].map(l => l.textContent);
T.check("tells you it switched off", !!toast && toast.checkVisibility() && /switched off/.test(text[0]) && /Restart Zen/.test(text[1] || ""), text);
return "ok";
//@shot toast
//@move 900 600
//@move 30 400
const T = Services.wm.getMostRecentWindow("navigator:browser").T;
await T.sleep(1200);
T.check("stays off until restart", !T.expanded());
return "ok";
