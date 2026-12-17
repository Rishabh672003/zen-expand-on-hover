// Collapsed sidebar: in a split pair, each tab's container line sits at the tile edge, as on other tabs.
// (Zen shrank the split tab background to the 3px line, so the line sat on top of the icon.)
const T = Services.wm.getMostRecentWindow("navigator:browser").T, { w } = T;
Services.prefs.setBoolPref("privacy.userContext.enabled", true);
const id = ContextualIdentityService.create("EohTest", "fingerprint", "orange").userContextId;
const sys = Services.scriptSecurityManager.getSystemPrincipal();
const tabs = [0, 1, 2].map(() => w.gBrowser.addTab("about:robots", { triggeringPrincipal: sys, userContextId: id }));
await T.sleep(1500);
w.gBrowser.selectedTab = tabs[0];
w.gZenViewSplitter.splitTabs([tabs[0], tabs[1]]);
await T.sleep(1500);
const m = t => { const l = T.rect(t.querySelector(".tab-context-line")), i = T.rect(t.querySelector(".tab-icon-image")), s = T.rect(t.querySelector(".tab-stack"));
  return { lineX: Math.round(l.x), lineR: Math.round(l.r), iconR: Math.round(i.r), stackR: Math.round(s.r), lineH: Math.round(l.h) }; };
T.check("collapsed", !T.expanded());
for (const [n, t] of [["first", tabs[0]], ["second", tabs[1]]]) {
  const v = m(t);
  T.check(`${n} split tab: line clear of the icon`, v.lineX >= v.iconR + 4, v);
  T.check(`${n} split tab: line at the tab edge`, Math.abs(v.lineR - v.stackR) <= 4, v);
}
return { split: m(tabs[0]), single: m(tabs[2]) };
//@shot collapsed
