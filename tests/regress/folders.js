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
return T.sample();
//@move 30 300
const T = Services.wm.getMostRecentWindow("navigator:browser").T;
const seen = [];
for (let i = 0; i < 30; i++) { seen.push(T.sample()); await T.sleep(50); }
const bad = seen.filter(s => s.folder.length && s.loose.length && Math.min(...s.folder) < Math.min(...s.loose) - 1);
T.check("folder tabs never left of loose tabs while expanding", bad.length === 0, bad[0] || seen.at(-1));
T.check("folder tabs visible", seen.at(-1).folder.length > 0);
return "ok";
//@shot first
