// Space name, folder and tab rows line up when expanded: same text start, same text size,
// and the folder highlight has the tab highlight's corners.
const T = Services.wm.getMostRecentWindow("navigator:browser").T, { w, g } = T;
const tabs = T.addTabs(5);
await T.sleep(800);
w.gZenFolders.createFolder([tabs[1], tabs[2]], { renameFolder: false });
await T.sleep(1000);
return "ok";
//@move 30 300
const T = Services.wm.getMostRecentWindow("navigator:browser").T, { w, d } = T;
await T.sleep(1500);
const ws = d.querySelector(`zen-workspace[id="${w.gZenWorkspaces.activeWorkspace}"]`);
const name = (d.querySelector(".zen-current-workspace-indicator:not([hidden])") || ws.querySelector(".zen-current-workspace-indicator"))
  .querySelector(".zen-current-workspace-indicator-name");
const lc = ws.querySelector("zen-folder > .tab-group-label-container");
const folderLabel = lc.querySelector(".tab-group-label");
const tab = T.looseTabs()[0], tabLabel = tab.querySelector(".tab-label");
// Where the text itself starts: label boxes can begin left of their text.
const x = e => { const r = d.createRange(); r.selectNodeContents(e); return Math.round(r.getClientRects()[0]?.x ?? T.rect(e).x); };
const cs = e => getComputedStyle(e);
T.check("folder name starts where tab names do", Math.abs(x(folderLabel) - x(tabLabel)) <= 1, { folder: x(folderLabel), tab: x(tabLabel) });
T.check("space name starts where tab names do", Math.abs(x(name) - x(tabLabel)) <= 1, { space: x(name), tab: x(tabLabel) });
T.check("space name same size as tab names", cs(name).fontSize === cs(tabLabel).fontSize, { space: cs(name).fontSize, tab: cs(tabLabel).fontSize });
T.check("folder name same size as tab names", cs(folderLabel).fontSize === cs(tabLabel).fontSize, { folder: cs(folderLabel).fontSize, tab: cs(tabLabel).fontSize });
const before = getComputedStyle(lc, "::before"), bg = cs(tab.querySelector(".tab-background"));
T.check("folder highlight corners match tabs", before.borderTopLeftRadius === bg.borderTopLeftRadius, { folder: before.borderTopLeftRadius, tab: bg.borderTopLeftRadius });
return "ok";
//@shot expanded
