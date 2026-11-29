// T5: two spaces, switch space while overlay is open
const win = Services.wm.getMostRecentWindow("navigator:browser");
const W = win.gZenWorkspaces;
const ws = await W.createAndSaveWorkspace("Work", undefined, true);
await win.__t.sleep(500);
win.__t.ws = ws;
return { spaces: W.getWorkspaces().length ?? null };
//@move 30 400
const win = Services.wm.getMostRecentWindow("navigator:browser");
await win.__t.sleep(500);
const before = win.__t.info();
await win.gZenWorkspaces.changeWorkspace(win.__t.ws);
await win.__t.sleep(800);
return { T5_before: before.eoh, T5_afterSwitch: win.__t.info(), active: win.gZenWorkspaces.activeWorkspace === win.__t.ws.uuid };
//@shot 5-space2
// T6: tab drag in progress (movingtab) holds open; ends -> closes
const win = Services.wm.getMostRecentWindow("navigator:browser");
win.gBrowser.tabContainer.setAttribute("movingtab", "true");
return "set";
//@move 900 600
const win = Services.wm.getMostRecentWindow("navigator:browser");
await win.__t.sleep(700);
const held = win.__t.info().eoh;
win.gBrowser.tabContainer.removeAttribute("movingtab");
await win.__t.sleep(700);
return { T6_heldDuringDrag: held, T6_closedAfter: win.__t.info().eoh };
// T7: reversed window buttons layout (left sidebar)
const win2 = Services.wm.getMostRecentWindow("navigator:browser");
win2.document.documentElement.setAttribute("zen-window-buttons-reversed", "true");
await win2.__t.sleep(500);
return { T7_collapsed: win2.__t.info() };
//@move 30 400
const win = Services.wm.getMostRecentWindow("navigator:browser");
await win.__t.sleep(600);
return { T7_expanded: win.__t.info() };
//@shot 7-reversed
//@move 900 600
const win = Services.wm.getMostRecentWindow("navigator:browser");
await win.__t.sleep(600);
win.document.documentElement.removeAttribute("zen-window-buttons-reversed");
await win.gZenWorkspaces.changeWorkspace(win.gZenWorkspaces.getWorkspaces()[0]);
await win.__t.sleep(500);
return win.__t.info();
