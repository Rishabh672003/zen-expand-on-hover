// Enter the sidebar directly over the "+ New Tab" row (and over each row kind), check that
// every row stays put, including while the pointer rests on the New Tab button itself.
const w = Services.wm.getMostRecentWindow("navigator:browser");
const tb = w.document.getElementById("navigator-toolbox");
for (let i = 0; i < 30 && w.document.documentElement.hasAttribute("zen-eoh-expanded"); i++) await w.__t.sleep(100);
await w.__t.sleep(300);
const nt = [...tb.querySelectorAll("#tabs-newtab-button > .toolbarbutton-icon")].find(n => { const b = n.getBoundingClientRect(); return n.checkVisibility() && b.x >= 0 && b.x < 60; });
const b = nt.getBoundingClientRect();
w.__t.c11 = w.__t.rows();
return { rx: Math.round(b.x + b.width / 2), ry: Math.round(b.y + b.height / 2) };
//@move $
const w = Services.wm.getMostRecentWindow("navigator:browser");
await w.__t.sleep(120);
const mid = w.__t.rows();
await w.__t.sleep(600);
const e = w.__t.rows();
const moved = e.filter(x => !w.__t.c11.includes(x));
const nb = w.document.querySelector("zen-workspace[active] #tabs-newtab-button") || [...w.document.querySelectorAll("#tabs-newtab-button")].find(x => x.matches(":hover"));
return { expanded: w.document.documentElement.getAttribute("zen-eoh-expanded"), newTabHovered: !!nb?.matches(":hover"), midAnimNewTab: mid.filter(x => x.startsWith("NewTab")), collapsedNewTab: w.__t.c11.filter(x => x.startsWith("NewTab")), ALL_ROWS_STAY: moved.length === 0 && e.length === w.__t.c11.length, moved };
//@move 900 600
