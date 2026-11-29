// Corner radius of tab highlights and essentials: collapsed vs hover-expanded.
const w = Services.wm.getMostRecentWindow("navigator:browser");
w.__r = { sleep: ms => new Promise(r => w.setTimeout(r, ms)) };
w.__r.radii = () => {
  const g = w.gBrowser;
  const sel = g.selectedTab.querySelector(".tab-background");
  const ess = [...w.document.querySelectorAll(".tabbrowser-tab[zen-essential]")].find(t => t.checkVisibility())?.querySelector(".tab-background");
  const r = e => e ? w.getComputedStyle(e).borderTopLeftRadius : "-";
  return { selectedTab: r(sel), essential: r(ess) };
};
return { collapsed: w.__r.radii() };
//@move 30 300
const w = Services.wm.getMostRecentWindow("navigator:browser"); await w.__r.sleep(700);
return { expanded: w.__r.radii() };
//@move 900 600
