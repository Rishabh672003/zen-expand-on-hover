// A hovered tab's end button (the "×", or a pinned tab's unload "−") sits a little inside the
// tab's highlight, the same gap on both, never flush against its edge.
const T = Services.wm.getMostRecentWindow("navigator:browser").T, { w, d, g } = T;
const tabs = T.addTabs(3, "about:robots");
await T.sleep(1200);
g.pinTab(tabs[0]);
await T.sleep(800);
T.tabs = tabs;
T.gap = tab => {
  const b = [...tab.querySelectorAll(".tab-close-button, .tab-reset-button")].find(e => e.checkVisibility({ visibilityProperty: true }));
  if (!b) return null;
  const bg = T.rect(tab.querySelector(".tab-background")), r = T.rect(b);
  return { button: b.classList.contains("tab-reset-button") ? "unload" : "close", gap: +(bg.r - r.r).toFixed(1) };
};
return "ok";
//@move 30 400
const T = Services.wm.getMostRecentWindow("navigator:browser").T;
await T.sleep(1200);
const r = T.rect(T.tabs[0]);
return { rx: Math.round(r.cx), ry: Math.round(r.cy) };
//@move $
const T = Services.wm.getMostRecentWindow("navigator:browser").T;
await T.sleep(600);
T.pinned = T.gap(T.tabs[0]);
const r = T.rect(T.tabs[2]);
return { rx: Math.round(r.cx), ry: Math.round(r.cy) };
//@move $
const T = Services.wm.getMostRecentWindow("navigator:browser").T;
await T.sleep(600);
const normal = T.gap(T.tabs[2]);
T.check("pinned tab shows its unload button on hover", T.pinned?.button === "unload", T.pinned);
T.check("normal tab shows its close button on hover", normal?.button === "close", normal);
T.check("unload button sits inside the highlight", T.pinned?.gap >= 3, T.pinned);
T.check("same gap as the close button", !!normal && !!T.pinned && Math.abs(T.pinned.gap - normal.gap) < 0.5, { unload: T.pinned?.gap, close: normal?.gap });
return "ok";
