// T1: context menu from a tab holds the overlay open
const win = Services.wm.getMostRecentWindow("navigator:browser");
const m = win.document.getElementById("tabContextMenu");
if (m.state === "open") m.hidePopup();
await win.__t.sleep(400);
return { start: win.__t.info().eoh };
//@move 30 400
// Right-click a real regular tab row (position read from the DOM, not hard-coded).
const win = Services.wm.getMostRecentWindow("navigator:browser");
await win.__t.sleep(500);
const tab = win.gBrowser.visibleTabs.find(t => !t.pinned && !t.hasAttribute("zen-essential") && t.checkVisibility());
const b = tab.getBoundingClientRect();
return { expanded: win.__t.info().eoh, rx: Math.round(b.x + 60), ry: Math.round(b.y + b.height / 2) };
//@rclick $
const win = Services.wm.getMostRecentWindow("navigator:browser");
await win.__t.sleep(300);
const m = win.document.getElementById("tabContextMenu");
return { menu: m.state, triggerIsTab: !!m.triggerNode?.closest?.("tab") };
//@move 900 600
const win = Services.wm.getMostRecentWindow("navigator:browser");
await win.__t.sleep(800);
const heldOpen = win.__t.info().eoh;
for (const p of win.document.querySelectorAll("menupopup, panel")) if (p.state === "open") p.hidePopup();
await win.__t.sleep(800);
return { T1_heldOpenWhileMenu: heldOpen, T1_closedAfterMenu: win.__t.info().eoh === null };
//@move 30 400
// T2: user pins sidebar open while hovering -> Zen owns it; unpin -> collapsed, no re-open until re-enter
const win = Services.wm.getMostRecentWindow("navigator:browser");
await win.__t.sleep(500);
const a = win.__t.info();
Services.prefs.setBoolPref("zen.view.sidebar-expanded", true);
await win.__t.sleep(400);
const b = win.__t.info();
Services.prefs.setBoolPref("zen.view.sidebar-expanded", false);
await win.__t.sleep(600);
const c = win.__t.info();
return { T2_hovered: [a.eoh, a.zen], T2_pinned: [b.eoh, b.zen, b.content], T2_unpinned_while_hovering: [c.eoh, c.zen, c.content] };
//@move 900 600
//@move 30 400
const win = Services.wm.getMostRecentWindow("navigator:browser");
await win.__t.sleep(500);
const r = win.__t.info();
// T3: compact mode toggled while open -> reset
win.gZenCompactModeManager.preference = true;
await win.__t.sleep(600);
const c = win.__t.info();
const cm = win.document.documentElement.getAttribute("zen-compact-mode");
win.gZenCompactModeManager.preference = false;
await win.__t.sleep(600);
return { T2_reopensAfterReenter: r.eoh, T3_compact: [cm, c.eoh, c.zen], T3_after: win.__t.info() };
//@move 900 600
// T4: right side
const win = Services.wm.getMostRecentWindow("navigator:browser");
await win.__t.sleep(500);
Services.prefs.setBoolPref("zen.tabs.vertical.right-side", true);
await win.__t.sleep(800);
return win.__t.info();
//@move 1250 400
const win = Services.wm.getMostRecentWindow("navigator:browser");
await win.__t.sleep(600);
return { T4_right: win.__t.info() };
//@shot 4-right
//@move 600 600
const win = Services.wm.getMostRecentWindow("navigator:browser");
await win.__t.sleep(700);
const r = win.__t.info();
Services.prefs.setBoolPref("zen.tabs.vertical.right-side", false);
await win.__t.sleep(500);
return { T4_closed: r, reset: win.__t.info() };
