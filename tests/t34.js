// Rename a folder from its context menu inside the hover overlay.
const w = Services.wm.getMostRecentWindow("navigator:browser");
const d = w.document;
w.__n = { sleep: ms => new Promise(r => w.setTimeout(r, ms)) };
const target = d.querySelector("zen-workspace[haspinnedtabs]");
if (target && !target.hasAttribute("active")) await w.gZenWorkspaces.changeWorkspace(w.gZenWorkspaces.getWorkspaceFromId(target.id));
await w.__n.sleep(600);
return { hasFolder: !!d.querySelector("zen-workspace[active] zen-folder") };
//@move 30 300
const w = Services.wm.getMostRecentWindow("navigator:browser");
const d = w.document;
await w.__n.sleep(700);
const label = d.querySelector("zen-workspace[active] zen-folder > .tab-group-label-container .tab-group-label");
w.__n.label = label;
w.__n.oldName = label.textContent;
const b = label.getBoundingClientRect();
return { expanded: d.documentElement.getAttribute("zen-eoh-expanded"), name: w.__n.oldName, rx: Math.round(b.x + 20), ry: Math.round(b.y + b.height / 2) };
//@rclick $
const w = Services.wm.getMostRecentWindow("navigator:browser");
const d = w.document;
await w.__n.sleep(400);
const item = d.getElementById("context_zenFolderRename");
const menu = item?.closest("menupopup");
const r = { menuOpen: menu?.state };
if (menu?.state === "open") menu.activateItem(item);
await w.__n.sleep(500);
const input = d.getElementById("tab-label-input");
r.renameInputShown = !!input && input.checkVisibility();
r.renamingAttr = d.documentElement.getAttribute("zen-renaming-tab");
r.stillExpanded = d.documentElement.getAttribute("zen-eoh-expanded");
if (input) {
  input.value = "renamed folder";
  input.dispatchEvent(new w.KeyboardEvent("keydown", { key: "Enter", bubbles: true }));
  await w.__n.sleep(500);
}
r.newName = w.__n.label.textContent;
r.RENAMED = r.newName === "renamed folder";
// put the old name back
if (r.RENAMED) { const f = w.__n.label.closest("zen-folder"); await f.onRenameFinished?.(w.__n.oldName); }
return r;
//@move 900 600
