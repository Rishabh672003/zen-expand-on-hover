// Hover the space row in the overlay: the letter must stay (no fold arrow swapped in).
const w = Services.wm.getMostRecentWindow("navigator:browser");
w.__s27 = { sleep: ms => new Promise(r => w.setTimeout(r, ms)) };
// switch to a space that has pinned tabs (that's when Zen swaps in the fold arrow)
const target = w.document.querySelector("zen-workspace[haspinnedtabs]");
if (target && !target.hasAttribute("active")) await w.gZenWorkspaces.changeWorkspace(w.gZenWorkspaces.getWorkspaceFromId(target.id));
await w.__s27.sleep(800);
return { space: w.document.querySelector("zen-workspace[active]")?.getAttribute("haspinnedtabs") };
//@move 30 400
const w = Services.wm.getMostRecentWindow("navigator:browser");
await w.__s27.sleep(700);
const ind = w.document.querySelector("zen-workspace[active] .zen-current-workspace-indicator");
const b = ind.getBoundingClientRect();
return { haspinned: ind.closest("zen-workspace").hasAttribute("haspinnedtabs"), rx: Math.round(b.x + 30), ry: Math.round(b.y + b.height / 2) };
//@move $
const w = Services.wm.getMostRecentWindow("navigator:browser");
await w.__s27.sleep(400);
const ind = w.document.querySelector("zen-workspace[active] .zen-current-workspace-indicator");
const st = s => { const e = ind.querySelector(".zen-current-workspace-indicator-" + s); const cs = w.getComputedStyle(e); const r = e.getBoundingClientRect(); return `display=${cs.display} op=${cs.opacity} cx=${Math.round(r.x + r.width / 2)}`; };
return { rowHovered: ind.matches(":hover"), expanded: w.document.documentElement.getAttribute("zen-eoh-expanded"), letter: st("icon"), arrow: st("chevron") };
//@shot space-row-hover
//@move 900 600
