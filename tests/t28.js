// Space row in the overlay: letter/name positions and stack margins, row not hovered vs hovered.
const w = Services.wm.getMostRecentWindow("navigator:browser");
w.__s28 = { sleep: ms => new Promise(r => w.setTimeout(r, ms)) };
w.__s28.m = () => {
  const ind = w.document.querySelector("zen-workspace[active] .zen-current-workspace-indicator");
  const x = s => { const e = ind.querySelector(".zen-current-workspace-indicator-" + s); const r = e.getBoundingClientRect(); return Math.round(r.x); };
  const st = w.getComputedStyle(ind.querySelector(".zen-current-workspace-indicator-stack"));
  return { letterX: x("icon"), nameX: x("name"), stackMargin: st.marginInlineStart + " / " + st.marginInlineEnd, rowHovered: ind.matches(":hover") };
};
return 1;
//@move 30 300
const w = Services.wm.getMostRecentWindow("navigator:browser");
await w.__s28.sleep(700);
w.__s28.a = w.__s28.m();
const ind = w.document.querySelector("zen-workspace[active] .zen-current-workspace-indicator");
const b = ind.getBoundingClientRect();
return { rx: Math.round(b.x + 30), ry: Math.round(b.y + b.height / 2) };
//@move $
const w = Services.wm.getMostRecentWindow("navigator:browser");
await w.__s28.sleep(400);
const h = w.__s28.m();
return { notHovered: w.__s28.a, hovered: h, NAME_STAYS: w.__s28.a.nameX === h.nameX && w.__s28.a.letterX === h.letterX };
//@move 900 600
