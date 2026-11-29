// In the overlay: double-clicking a tab title must NOT start a rename (menu renames still do).
const w = Services.wm.getMostRecentWindow("navigator:browser");
w.__dc = { sleep: ms => new Promise(r => w.setTimeout(r, ms)) };
return 1;
//@move 30 300
const w = Services.wm.getMostRecentWindow("navigator:browser");
const d = w.document;
await w.__dc.sleep(700);
const tab = w.gBrowser.visibleTabs.find(t => !t.pinned && !t.hasAttribute("zen-essential") && t.checkVisibility());
const label = tab.querySelector(".tab-label-container");
const b = label.getBoundingClientRect();
const opts = { bubbles: true, cancelable: true, clientX: b.x + 20, clientY: b.y + b.height / 2, detail: 2, view: w };
label.dispatchEvent(new w.MouseEvent("dblclick", opts));
await w.__dc.sleep(400);
const input = d.getElementById("tab-label-input");
const r = { overlayOpen: d.documentElement.getAttribute("zen-eoh-expanded"), dblclickStartedRename: !!input, renamingAttr: d.documentElement.getAttribute("zen-renaming-tab") };
if (input) input.dispatchEvent(new w.KeyboardEvent("keydown", { key: "Escape", bubbles: true }));
return r;
//@move 900 600
