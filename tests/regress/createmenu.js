// With containers on, a long press on the New Tab button opens one menu, not two: Zen's "create" menu,
// with the containers in its "New Container Tab" submenu. (Firefox's own container menu used to open too.)
const T = Services.wm.getMostRecentWindow("navigator:browser").T, { w, d } = T;
Services.prefs.setBoolPref("privacy.userContext.enabled", true);
ContextualIdentityService.create("EohTest", "fingerprint", "blue");
T.addTabs(3, "about:robots");
await T.sleep(1500);
T.button = () => [...d.querySelectorAll("#tabs-newtab-button")].find(e => e.checkVisibility());
T.check("New Tab button has Firefox's container hold menu", T.button().querySelector(".new-tab-popup") !== null);
const r = T.rect(T.button());
return { rx: Math.round(r.cx), ry: Math.round(r.cy) };
//@down $
const T = Services.wm.getMostRecentWindow("navigator:browser").T, { w, d } = T;
await T.sleep(1200);
const open = [...d.querySelectorAll("menupopup")].filter(p => p.state === "open").map(p => p.id || p.className);
T.check("long press opens only Zen's create menu", open.length === 1 && open[0] === "zenCreateNewPopup", open);
const sub = d.getElementById("eoh-new-container-tab");
T.check("create menu has a visible containers submenu", !!sub && !sub.hidden);
// Its label lines up with Zen's items (it had no icon, so the label sat further left).
const labelX = e => Math.round([...e.querySelectorAll("label, .menu-text, .menu-iconic-text")].find(l => l.getBoundingClientRect().width)?.getBoundingClientRect().x);
const xs = [...d.getElementById("zenCreateNewPopup").children].filter(e => e.localName !== "menuseparator").map(labelX);
T.check("submenu label lines up with the other items", xs.every(x => x === xs[0]) && !Number.isNaN(xs[0]), xs);
sub.openMenu(true);
await T.sleep(800);
const labels = [...sub.menupopup.children].map(e => e.getAttribute("label") || e.localName);
T.check("submenu lists the containers", labels.includes("EohTest"), labels);
const before = w.gBrowser.tabs.length;
[...sub.menupopup.children].find(e => e.getAttribute("label") === "EohTest").doCommand();
await T.sleep(800);
T.check("choosing a container opens a tab in it", w.gBrowser.tabs.length === before + 1 && w.gBrowser.selectedTab.userContextId > 0,
  { tabs: [before, w.gBrowser.tabs.length], ctx: w.gBrowser.selectedTab.userContextId });
d.getElementById("zenCreateNewPopup").hidePopup();
//@up
const T = Services.wm.getMostRecentWindow("navigator:browser").T, { w } = T;
await T.sleep(500);
// Zen's New Tab command opens the address bar; the tab appears only after typing, so count commands.
T.cmds = [];
w.addEventListener("command", e => T.cmds.push(e.target.id), true);
const r = T.rect(T.button());
return { rx: Math.round(r.cx), ry: Math.round(r.cy) };
//@down $
//@up
const T = Services.wm.getMostRecentWindow("navigator:browser").T, { w } = T;
await T.sleep(800);
const open = [...T.d.querySelectorAll("menupopup")].filter(p => p.state === "open").length;
T.check("a click still runs New Tab, with no menu", T.cmds.filter(c => c === "cmd_newNavigatorTab").length === 1 && open === 0, { cmds: T.cmds, open });
