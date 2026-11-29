// Context menu hold on this layout: right-click a real tab row, move away, close menu.
const w = Services.wm.getMostRecentWindow("navigator:browser");
w.__t.sleep = w.__t.sleep || (ms => new Promise(r => w.setTimeout(r, ms)));
w.__t.openPopups = () => [...w.document.querySelectorAll("menupopup, panel")].filter(p => p.state === "open").map(p => p.id || p.localName);
return { before: w.__t.openPopups() };
//@move 30 330
const w = Services.wm.getMostRecentWindow("navigator:browser"); await w.__t.sleep(500); return { expanded: w.document.documentElement.getAttribute("zen-eoh-expanded") };
//@rclick 100 330
const w = Services.wm.getMostRecentWindow("navigator:browser"); await w.__t.sleep(300); return { open: w.__t.openPopups(), trigger: w.document.getElementById("tabContextMenu").triggerNode?.closest?.("tab")?.label };
//@move 900 700
const w = Services.wm.getMostRecentWindow("navigator:browser");
await w.__t.sleep(800);
const held = w.document.documentElement.getAttribute("zen-eoh-expanded");
for (const p of w.document.querySelectorAll("menupopup, panel")) if (p.state === "open") p.hidePopup();
await w.__t.sleep(800);
return { heldWhileMenuOpen: held, closedAfterMenu: w.document.documentElement.getAttribute("zen-eoh-expanded") === null, stillOpen: w.__t.openPopups() };
