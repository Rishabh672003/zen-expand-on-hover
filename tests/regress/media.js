// With a media card showing, expanding must not move the tabs or the "+": Zen shows the card only
// while expanded, as its own row that shortened the list. It sits beside the bottom button
// instead. A list scrolled to its end keeps its last tab above the "+" and comes back to the
// same place on collapse.
const T = Services.wm.getMostRecentWindow("navigator:browser").T, { g, d } = T;
T.addTabs(30);
await T.sleep(1000);
T.fakeMedia();
g.selectedTab = T.looseTabs().at(-1);
await T.sleep(1000);
T.lastY = () => Math.round(T.rect(T.looseTabs().at(-1)).y);
for (let i = 0, y = NaN; i < 20 && y !== (y = T.lastY()); i++) await T.sleep(150); // let Zen's scroll to the selected tab settle
T.ys = () => T.looseTabs().slice(-6).map(t => +T.rect(t.querySelector(".tab-icon-image, .tab-throbber, .tab-icon-stack")).cy.toFixed(1));
T.plusY = () => +T.rect(T.plusRow()).cy.toFixed(1);
T.before = T.lastY();
T.ys0 = T.ys();
T.plus0 = T.plusY();
T.check("last tab above \"+\" when collapsed", T.rect(T.looseTabs().at(-1)).b <= T.rect(T.plusRow()).y + 1,
  { tabBottom: T.rect(T.looseTabs().at(-1)).b, plusTop: T.rect(T.plusRow()).y });
return T.before;
//@shot collapsed
//@move 30 400
const T = Services.wm.getMostRecentWindow("navigator:browser").T, { d } = T;
await T.sleep(1200);
const last = T.rect(T.looseTabs().at(-1)), plus = T.rect(T.plusRow());
T.check("last tab above \"+\" when expanded", last.b <= plus.y + 1, { tabBottom: last.b, plusTop: plus.y });
const ys = T.ys();
T.check("tabs don't move when the player shows", ys.every((y, i) => Math.abs(y - T.ys0[i]) < 0.5), { before: T.ys0, now: ys });
T.check("\"+\" doesn't move", Math.abs(T.plusY() - T.plus0) < 0.5, { before: T.plus0, now: T.plusY() });
const card = T.rect(d.querySelector("#zen-media-controls-toolbar .zen-media-card"));
const buttons = [...d.querySelectorAll("#zen-sidebar-foot-buttons > toolbarbutton")].filter(b => b.checkVisibility()).map(b => T.rect(b));
const lastButton = buttons.at(-1), toolbox = T.rect(d.getElementById("navigator-toolbox"));
T.check("player in the bottom button's row", Math.abs(card.cy - lastButton.cy) <= 2, { card: [card.y, card.b], button: [lastButton.y, lastButton.b] });
T.check("player clear of the buttons", buttons.every(b => card.x >= b.r), { cardX: card.x, buttonsRight: buttons.map(b => b.r) });
T.tabBg = T.rect(T.looseTabs().at(-1).querySelector(".tab-background"));
T.check("player's right edge lines up with the tabs", Math.abs(card.r - T.tabBg.r) <= 1, { cardRight: card.r, tabRight: T.tabBg.r });
T.card0 = card.h;
const play = T.rect(d.querySelector("#zen-media-controls-toolbar .zen-media-playpause-button"));
T.play0 = play.cx;
return { rx: Math.round(play.cx), ry: Math.round(play.cy) };
//@shot expanded
//@move $
// Hovered, the card opens across the whole tab column (it once grew only inside the slot beside
// the bottom button and cut across the rows above), without moving the playback buttons. The
// button row (z-index 2, full width) once sat on top of the player and ate its clicks and hover.
const T = Services.wm.getMostRecentWindow("navigator:browser").T, { d } = T;
await T.sleep(1000);
const card = d.querySelector("#zen-media-controls-toolbar .zen-media-card");
const play = card.querySelector(".zen-media-playpause-button"), p = T.rect(play), hit = d.elementFromPoint(p.cx, p.cy);
T.check("play/pause button gets the click", play === hit || play.contains(hit), { hit: hit && (hit.localName + "#" + hit.id + "." + hit.className) });
T.check("player grows on hover", card.matches(":hover") && T.rect(card).h > T.card0 + 20, { before: T.card0, now: T.rect(card).h });
const c = T.rect(card);
const foot = [...d.querySelectorAll("#zen-sidebar-foot-buttons > toolbarbutton")].filter(b => b.checkVisibility());
if (foot.length === 1) {
  T.check("hovered player spans the tab column", Math.abs(c.x - T.tabBg.x) <= 1 && Math.abs(c.r - T.tabBg.r) <= 1, { card: [c.x, c.r], tabs: [T.tabBg.x, T.tabBg.r] });
} else { // a stacked second button would sit on its upper rows
  T.check("hovered player stays clear of stacked buttons", foot.every(b => c.x >= T.rect(b).r), { cardX: c.x, buttonsRight: foot.map(b => T.rect(b).r) });
}
T.check("play/pause doesn't move on hover", Math.abs(p.cx - T.play0) < 0.5, { rest: T.play0, hovered: p.cx });
T.check("bottom buttons still get their clicks", foot.every(b => { const r = T.rect(b), h = d.elementFromPoint(r.cx, r.cy); return b === h || b.contains(h); }),
  foot.map(b => { const r = T.rect(b), h = d.elementFromPoint(r.cx, r.cy); return h && (h.localName + "#" + h.id); }));
const info = T.rect(card.querySelector(".zen-media-info-vbox"));
return { rx: Math.round(info.cx), ry: Math.round(info.y + 6) };
//@shot hovered
//@down $
//@move 140 600
//@up
//@move 900 400
// Pressing on the player and nudging fires a dragstart with no drag after it (no dragend): it
// once left the overlay held open for good.
const T = Services.wm.getMostRecentWindow("navigator:browser").T;
await T.sleep(1200);
T.check("collapses after pressing and nudging the player", !T.expanded());
T.check("last tab back where it was after collapse", Math.abs(T.lastY() - T.before) <= 1, { before: T.before, now: T.lastY() });
T.check("last tab above \"+\" after collapse", T.rect(T.looseTabs().at(-1)).b <= T.rect(T.plusRow()).y + 1);
return "ok";
