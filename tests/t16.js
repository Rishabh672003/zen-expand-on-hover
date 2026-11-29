// Pressing a tab must not scale it (default), and must when keep-click-animation is on.
const w = Services.wm.getMostRecentWindow("navigator:browser");
const d = w.document;
const tab = w.gBrowser.visibleTabs.find(t => !t.pinned && !t.hasAttribute("zen-essential") && t.checkVisibility());
const b = tab.getBoundingClientRect();
w.__t.t16tab = tab;
return { rx: Math.round(b.x + 30), ry: Math.round(b.y + b.height / 2) };
//@move $
const w = Services.wm.getMostRecentWindow("navigator:browser");
await w.__t.sleep(600);
const tab = w.__t.t16tab;
// emulate the pressed state the way Gecko does for :active
const IU = InspectorUtils;
IU.addPseudoClassLock(tab, ":active");
await w.__t.sleep(250);
const pressed = w.getComputedStyle(tab).scale;
Services.prefs.setBoolPref("mod.expand-on-hover.keep-click-animation", true);
await w.__t.sleep(250);
const pressedKeep = w.getComputedStyle(tab).scale;
IU.removePseudoClassLock(tab, ":active");
Services.prefs.clearUserPref("mod.expand-on-hover.keep-click-animation");
return { scaleWhilePressed: pressed, scaleWhilePressedWithKeepOption: pressedKeep };
//@move 900 600
