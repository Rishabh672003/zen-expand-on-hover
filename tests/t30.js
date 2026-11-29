// Collapsed sidebar: what overlaps the space letter, not hovered and with the pointer on the row?
const w = Services.wm.getMostRecentWindow("navigator:browser");
const d = w.document;
w.__o = { sleep: ms => new Promise(r => w.setTimeout(r, ms)) };
// space with pinned tabs, like the user's
const target = d.querySelector("zen-workspace[haspinnedtabs]");
if (target && !target.hasAttribute("active")) await w.gZenWorkspaces.changeWorkspace(w.gZenWorkspaces.getWorkspaceFromId(target.id));
await w.__o.sleep(600);
Services.prefs.setStringPref("mod.expand-on-hover.open-delay", "2000");
w.__o.dump = () => {
  const ind = d.querySelector("zen-workspace[active] .zen-current-workspace-indicator");
  const ib = ind.querySelector(".zen-current-workspace-indicator-icon").getBoundingClientRect();
  const visibleHere = [...ind.querySelectorAll("*")].filter(e => { const r = e.getBoundingClientRect(); const cs = w.getComputedStyle(e); return e.checkVisibility() && cs.opacity !== "0" && r.width > 0 && r.right > ib.x && r.x < ib.right && r.bottom > ib.y && r.y < ib.bottom; }).map(e => `${e.localName}.${String(e.className).split(" ")[0]} ${Math.round(e.getBoundingClientRect().width)}px op=${w.getComputedStyle(e).opacity}`);
  const atCenter = d.elementsFromPoint(ib.x + ib.width / 2, ib.y + ib.height / 2).slice(0, 4).map(e => `${e.localName}.${String(e.className).split(" ")[0]}`);
  return { rowHovered: ind.matches(":hover"), overlapping: visibleHere, stackAtLetterCenter: atCenter };
};
const ind = d.querySelector("zen-workspace[active] .zen-current-workspace-indicator");
const b = ind.getBoundingClientRect();
w.__o.idle = w.__o.dump();
return { rx: Math.round(b.x + b.width / 2), ry: Math.round(b.y + b.height / 2) };
//@shot letter-idle
//@move $
const w = Services.wm.getMostRecentWindow("navigator:browser");
await w.__o.sleep(300);
const r = { notHovered: w.__o.idle, rowHovered: w.__o.dump(), expanded: w.document.documentElement.getAttribute("zen-eoh-expanded") };
return r;
//@shot letter-hover
//@move 900 600
Services.prefs.clearUserPref("mod.expand-on-hover.open-delay");
return 1;
