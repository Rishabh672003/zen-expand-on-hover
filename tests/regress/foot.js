// Nothing at the bottom moves on hover: the New Tab "+" row and the bottom buttons (Library,
// create-new) keep their collapsed positions when expanded, with a short list and with an
// overflowing list scrolled to its middle. (Zen's expanded bottom bar is a shorter row, which
// used to let the tab list grow and move all of them.)
const T = Services.wm.getMostRecentWindow("navigator:browser").T, { d } = T;
T.addTabs(3);
await T.sleep(1000);
// Where each icon is drawn (the buttons' boxes change size between the two layouts).
T.spots = () => {
  const els = [T.plusRow()?.querySelector("#tabs-newtab-button"), ...d.querySelectorAll("#zen-sidebar-foot-buttons > toolbarbutton")].filter(e => e?.checkVisibility());
  return els.map(e => {
    const icon = [...e.querySelectorAll(".toolbarbutton-icon, .zen-library-sprite")].find(i => i.checkVisibility()) || e;
    return [e.id, +T.rect(icon).cx.toFixed(1), +(T.rect(icon).y + T.rect(icon).h / 2).toFixed(1)];
  });
};
T.compare = (label, before, after) => {
  for (const [id, x, y] of before) {
    const now = after.find(a => a[0] === id);
    T.check(`${label}: ${id} stays put`, !!now && Math.abs(now[1] - x) < 0.5 && Math.abs(now[2] - y) < 0.5, { before: [x, y], after: now?.slice(1) });
  }
};
T.before = T.spots();
return T.before;
//@move 30 300
const T = Services.wm.getMostRecentWindow("navigator:browser").T;
await T.sleep(1200);
T.check("short list: expanded", T.expanded());
T.compare("short list", T.before, T.spots());
return T.spots();
//@move 900 400
const T = Services.wm.getMostRecentWindow("navigator:browser").T, { g } = T;
await T.sleep(800);
T.addTabs(30);
await T.sleep(1000);
g.selectedTab = T.looseTabs()[15];
await T.sleep(1000);
T.before = T.spots();
return T.before;
//@move 30 300
const T = Services.wm.getMostRecentWindow("navigator:browser").T;
await T.sleep(1200);
T.check("long list: expanded", T.expanded());
T.compare("long list", T.before, T.spots());
return T.spots();
