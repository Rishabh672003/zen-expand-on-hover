// With a media card showing, a list scrolled to its end must keep its last tab visible above the
// "+" row when expanded, and come back to the same place on collapse (it used to end up under "+").
const T = Services.wm.getMostRecentWindow("navigator:browser").T, { g } = T;
T.addTabs(30);
await T.sleep(1000);
T.fakeMedia();
g.selectedTab = T.looseTabs().at(-1);
await T.sleep(1000);
T.lastY = () => Math.round(T.rect(T.looseTabs().at(-1)).y);
T.before = T.lastY();
T.check("last tab above \"+\" when collapsed", T.rect(T.looseTabs().at(-1)).b <= T.rect(T.plusRow()).y + 1,
  { tabBottom: T.rect(T.looseTabs().at(-1)).b, plusTop: T.rect(T.plusRow()).y });
return T.before;
//@shot collapsed
//@move 30 400
const T = Services.wm.getMostRecentWindow("navigator:browser").T;
await T.sleep(1200);
const last = T.rect(T.looseTabs().at(-1)), plus = T.rect(T.plusRow());
T.check("last tab above \"+\" when expanded", last.b <= plus.y + 1, { tabBottom: last.b, plusTop: plus.y });
return "ok";
//@shot expanded
//@move 900 400
const T = Services.wm.getMostRecentWindow("navigator:browser").T;
await T.sleep(1200);
T.check("last tab back where it was after collapse", Math.abs(T.lastY() - T.before) <= 1, { before: T.before, now: T.lastY() });
T.check("last tab above \"+\" after collapse", T.rect(T.looseTabs().at(-1)).b <= T.rect(T.plusRow()).y + 1);
return "ok";
