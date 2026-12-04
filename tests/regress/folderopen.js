// Opening a folder that was closed on the first expand: its tabs must sit where they sit on
// later expands (reported as "the first time you open the folder the tab is on the left edge").
const T = Services.wm.getMostRecentWindow("navigator:browser").T, { w, d, g } = T;
const tabs = T.addTabs(4);
await T.sleep(800);
const folder = w.gZenFolders.createFolder([tabs[1]], { renameFolder: false });
await T.sleep(800);
g.selectedTab = tabs[3];
folder.collapsed = true;
await T.sleep(800);
T.iconX = () => [...d.querySelectorAll("zen-folder .tabbrowser-tab")].filter(t => t.checkVisibility())
  .map(t => Math.round(T.rect(t.querySelector(".tab-icon-stack")).x))[0];
T.folder = folder;
return { closed: folder.collapsed, visibleInFolder: T.iconX() ?? null };
//@move 30 300
const T = Services.wm.getMostRecentWindow("navigator:browser").T;
await T.sleep(800);
T.folder.collapsed = false;
await T.sleep(800);
T.first = T.iconX();
return { expanded: T.expanded(), first: T.first };
//@shot first-open
//@move 900 400
const T = Services.wm.getMostRecentWindow("navigator:browser").T;
await T.sleep(1000);
return { expanded: T.expanded() };
//@move 30 300
const T = Services.wm.getMostRecentWindow("navigator:browser").T;
await T.sleep(800);
const again = T.iconX();
T.check("folder tab on first open matches later expands", Math.abs(again - T.first) <= 1, { first: T.first, again });
return { first: T.first, again };
//@shot again
