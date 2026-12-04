// Folding cues while hover-expanded, without moving any icon:
// - an open folder gets a faint guide line in the left margin beside its tabs (none when closed);
// - the space row shows Zen's "fold pinned tabs" arrow at its end on hover and while pinned
//   tabs are folded, and the space letter stays where it is.
const T = Services.wm.getMostRecentWindow("navigator:browser").T, { w, d, g } = T;
const tabs = T.addTabs(7, "about:robots");
await T.sleep(1200);
g.pinTab(tabs[0]); g.pinTab(tabs[1]);
await T.sleep(500);
T.folder = w.gZenFolders.createFolder([tabs[3], tabs[4]], { renameFolder: false });
await T.sleep(1000);
g.selectedTab = tabs[6];
await T.sleep(800);
T.ind = [...d.querySelectorAll(".zen-current-workspace-indicator")].find(e => e.checkVisibility());
T.chevron = () => { const c = T.ind.querySelector(".zen-current-workspace-indicator-chevron"); return c.checkVisibility() ? T.rect(c) : null; };
T.letterX = () => +T.rect(T.ind.querySelector(".zen-current-workspace-indicator-icon")).x.toFixed(1);
T.line = () => { const s = w.getComputedStyle(T.folder.querySelector(":scope > .tab-group-container"), "::before"); return s.content !== "none" && s.width === "1px"; };
T.letter0 = T.letterX();
return T.letter0;
//@move 30 300
const T = Services.wm.getMostRecentWindow("navigator:browser").T;
await T.sleep(1200);
T.check("expanded", T.expanded());
T.check("open folder has a guide line", T.line());
T.check("no fold arrow while the space row isn't hovered", !T.chevron());
const r = T.rect(T.ind);
return { rx: Math.round(r.cx), ry: Math.round(r.cy) };
//@move $
const T = Services.wm.getMostRecentWindow("navigator:browser").T;
await T.sleep(800);
const c = T.chevron(), row = T.rect(T.ind);
T.check("fold arrow at the row's end on hover", !!c && c.r <= row.r && c.x > row.x + row.w * 0.75, c && { arrow: [c.x, c.r], row: [row.x, row.r] });
const dots = T.ind.querySelector(".zen-workspaces-actions");
T.check("fold arrow clear of the space menu button", !!c && !(dots?.checkVisibility() && c.r > T.rect(dots).x), c && dots && { arrow: [c.x, c.r], menu: [T.rect(dots).x, T.rect(dots).r] });
T.check("space letter stays put", Math.abs(T.letterX() - T.letter0) < 0.5, { before: T.letter0, now: T.letterX() });
return { rx: Math.round(row.cx), ry: Math.round(row.cy) };
//@down $
//@up
const T = Services.wm.getMostRecentWindow("navigator:browser").T;
await T.sleep(800);
T.check("clicking the row folds pinned tabs", T.ind.closest("zen-workspace").hasAttribute("collapsedpinnedtabs"));
return "ok";
//@move 30 300
const T = Services.wm.getMostRecentWindow("navigator:browser").T;
await T.sleep(800);
T.check("no arrow while folded and the row isn't hovered", !T.chevron());
T.folder.collapsed = true;
await T.sleep(800);
T.check("closed folder has no guide line", !T.line());
const r = T.rect(T.ind);
return { rx: Math.round(r.cx), ry: Math.round(r.cy) };
//@move $
const T = Services.wm.getMostRecentWindow("navigator:browser").T;
await T.sleep(800);
T.check("arrow on hover while folded", !!T.chevron());
return "ok";
