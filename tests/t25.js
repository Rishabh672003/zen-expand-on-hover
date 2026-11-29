// Collapsed strip, pointer resting on a tab (before the overlay opens): is a "×" shown, where?
const w = Services.wm.getMostRecentWindow("navigator:browser");
Services.prefs.setStringPref("mod.expand-on-hover.open-delay", "800");
const tab = w.gBrowser.visibleTabs.find(t => !t.pinned && !t.hasAttribute("zen-essential") && t.checkVisibility());
w.__x = { tab, sleep: ms => new Promise(r => w.setTimeout(r, ms)) };
const b = tab.getBoundingClientRect();
return { rx: Math.round(b.x + b.width / 2), ry: Math.round(b.y + b.height / 2) };
//@move $
const w = Services.wm.getMostRecentWindow("navigator:browser");
await w.__x.sleep(300);
const t = w.__x.tab;
const btn = t.querySelector(".tab-close-button");
const cs = w.getComputedStyle(btn), b = btn.getBoundingClientRect(), tb = t.getBoundingClientRect();
const icon = t.querySelector(".tab-icon-stack");
const r = { expanded: w.document.documentElement.getAttribute("zen-eoh-expanded"), hovered: t.matches(":hover"), close: `display=${cs.display} vis=${cs.visibility} op=${cs.opacity} box=${Math.round(b.x)},${Math.round(b.y)} ${Math.round(b.width)}x${Math.round(b.height)}`, tab: `${Math.round(tb.x)},${Math.round(tb.y)} ${Math.round(tb.width)}x${Math.round(tb.height)}`, iconVisible: w.getComputedStyle(icon).visibility + "/" + w.getComputedStyle(icon).opacity };
Services.prefs.clearUserPref("mod.expand-on-hover.open-delay");
return r;
//@shot collapsed-hover
//@move 900 600
