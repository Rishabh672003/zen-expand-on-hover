// The expanded panel's outer pixel columns must look the same beside the "+ New Tab" row as
// beside a tab row (the pinned "+" row used to paint over the 1px edge lines).
const T = Services.wm.getMostRecentWindow("navigator:browser").T;
T.addTabs(8);
await T.sleep(800);
return "ok";
//@move 30 300
const T = Services.wm.getMostRecentWindow("navigator:browser").T;
await T.sleep(1500);
T.check("expanded", T.expanded());
const tb = T.rect(T.toolbox()), plus = T.rect(T.plusRow()), tab = T.rect(T.looseTabs()[0]);
for (const [side, x] of [["left", Math.round(tb.x)], ["right", Math.round(tb.r) - 1]]) {
  const [besideTab] = await T.pixels(x, Math.round(tab.cy));
  const [besidePlus] = await T.pixels(x, Math.round(plus.cy));
  T.check(`${side} edge beside "+" matches beside a tab`, T.same(besideTab, besidePlus, 1), { x, besideTab, besidePlus });
}
return "ok";
