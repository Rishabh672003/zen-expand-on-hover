// The first expand after startup: tabs inside a folder must never be drawn left of the loose
// tabs (reported as "folder tabs appear on the left edge"; not reproduced yet, so this samples
// the whole expand animation).
const T = Services.wm.getMostRecentWindow("navigator:browser").T, { w, d } = T;
const tabs = T.addTabs(6);
await T.sleep(800);
w.gZenFolders.createFolder([tabs[1], tabs[2]], { renameFolder: false });
await T.sleep(1000);
const iconX = t => Math.round(T.rect(t.querySelector(".tab-icon-stack")).x);
T.sample = () => ({
  folder: [...d.querySelectorAll("zen-folder .tabbrowser-tab")].filter(t => t.checkVisibility()).map(iconX),
  loose: T.looseTabs().slice(0, 2).map(iconX),
});
// The open folder's picture (Zen offsets it differently collapsed and expanded). A long list
// (real profile) is still smooth-scrolling to the new tabs: wait for it to settle first.
const list = [...d.querySelectorAll(".workspace-arrowscrollbox")].find(e => e.checkVisibility())?.scrollbox;
for (let i = 0, last = -1; i < 40 && list && list.scrollTop !== last; i++) { last = list.scrollTop; await T.sleep(100); }
T.folderSvg = () => { const r = T.rect(d.querySelector("zen-folder .tab-group-folder-icon svg")); return [r.x, r.y]; };
T.svgBefore = T.folderSvg();
T.check("folder is open", d.querySelector("zen-folder .tab-group-folder-icon svg")?.getAttribute("state") === "open");
return T.sample();
//@move 30 300
const T = Services.wm.getMostRecentWindow("navigator:browser").T;
const seen = [];
for (let i = 0; i < 30; i++) { seen.push(T.sample()); await T.sleep(50); }
const bad = seen.filter(s => s.folder.length && s.loose.length && Math.min(...s.folder) < Math.min(...s.loose) - 1);
T.check("folder tabs never left of loose tabs while expanding", bad.length === 0, bad[0] || seen.at(-1));
T.check("folder tabs visible", seen.at(-1).folder.length > 0);
const svgNow = T.folderSvg();
T.check("open folder icon stays put", T.svgBefore.every((v, i) => Math.abs(v - svgNow[i]) < 0.5), { before: T.svgBefore, after: svgNow });
return "ok";
//@shot first
