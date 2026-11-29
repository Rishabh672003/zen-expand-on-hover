// Space row in the overlay with pinned tabs FOLDED (the user's state): letter only, no arrow,
// whether or not the row is hovered.
const w = Services.wm.getMostRecentWindow("navigator:browser");
const d = w.document;
w.__f8 = { sleep: ms => new Promise(r => w.setTimeout(r, ms)) };
const target = d.querySelector("zen-workspace[haspinnedtabs]");
if (target && !target.hasAttribute("active")) await w.gZenWorkspaces.changeWorkspace(w.gZenWorkspaces.getWorkspaceFromId(target.id));
await w.__f8.sleep(500);
const ws = d.querySelector("zen-workspace[active]");
// fold the pinned tabs the way Zen does (attribute + state)
if (!ws.hasAttribute("collapsedpinnedtabs")) { const ind = ws.querySelector(".zen-current-workspace-indicator"); ind.click?.(); await w.__f8.sleep(600); }
if (!ws.hasAttribute("collapsedpinnedtabs")) ws.setAttribute("collapsedpinnedtabs", "true");
w.__f8.st = () => { const ind = ws.querySelector(".zen-current-workspace-indicator"); const s = n => { const e = ind.querySelector(".zen-current-workspace-indicator-" + n); const cs = w.getComputedStyle(e); return cs.display === "none" || cs.opacity === "0" ? "hidden" : "shown"; }; return { letter: s("icon"), arrow: s("chevron"), rowHovered: ind.matches(":hover") }; };
return { folded: ws.hasAttribute("collapsedpinnedtabs") };
//@move 30 300
const w = Services.wm.getMostRecentWindow("navigator:browser"); await w.__f8.sleep(700);
w.__f8.a = w.__f8.st();
const ind = w.document.querySelector("zen-workspace[active] .zen-current-workspace-indicator"); const b = ind.getBoundingClientRect();
return { rx: Math.round(b.x + 30), ry: Math.round(b.y + b.height / 2) };
//@move $
const w = Services.wm.getMostRecentWindow("navigator:browser"); await w.__f8.sleep(400);
const h = w.__f8.st();
return { notHovered: w.__f8.a, rowHovered: h, NO_OVERLAP: w.__f8.a.arrow === "hidden" && h.arrow === "hidden" && w.__f8.a.letter === "shown" && h.letter === "shown" };
//@shot folded-row
//@move 900 600
