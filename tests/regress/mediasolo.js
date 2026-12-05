// With a single bottom button (Library only, the author's setup) and two players stacked the way
// Zen stacks them (the second behind the front one), hovering opens the cards across the whole tab
// column, the front card's playback buttons stay under the pointer, Library still gets its
// clicks, and the card behind isn't padded as if it sat beside Library.
const T = Services.wm.getMostRecentWindow("navigator:browser").T, { w, d, g } = T;
for (const b of d.querySelectorAll("#zen-sidebar-foot-buttons > toolbarbutton")) {
  if (b.checkVisibility() && b.id !== "zen-library-button") b.hidden = true;
}
T.addTabs(6);
await T.sleep(1000);
T.fakeMedia();
const bar = d.getElementById("zen-media-controls-toolbar");
const front = bar.querySelector(".zen-media-card");
const tpl = d.getElementById("zen-media-card-template");
bar.append(tpl.content ? tpl.content.cloneNode(true) : tpl.firstElementChild.cloneNode(true));
const back = bar.querySelectorAll(".zen-media-card")[1];
back.hidden = false;
// What Zen's #updateStack() sets
for (const [card, i] of [[front, 0], [back, 1]]) {
  card.toggleAttribute("stacked-behind", i > 0);
  card.style.setProperty("--zen-media-card-index", i);
  card.style.setProperty("--zen-media-card-peek-level", i);
  card.style.zIndex = 100 - i;
}
bar.style.setProperty("--zen-media-stack-behind", 1);
g.selectedTab = T.looseTabs().at(-1);
await T.sleep(800);
const foot = [...d.querySelectorAll("#zen-sidebar-foot-buttons > toolbarbutton")].filter(b => b.checkVisibility());
T.check("one bottom button", foot.length === 1, foot.map(b => b.id));
return "ok";
//@move 30 300
const T = Services.wm.getMostRecentWindow("navigator:browser").T, { d } = T;
await T.sleep(1200);
const front = d.querySelector("#zen-media-controls-toolbar .zen-media-card:not([stacked-behind])");
const button = T.rect([...d.querySelectorAll("#zen-sidebar-foot-buttons > toolbarbutton")].find(b => b.checkVisibility()));
const c = T.rect(front);
T.tabBg = T.rect(T.looseTabs().at(-1).querySelector(".tab-background"));
T.check("front player beside the button, 1-3px clear", c.x - button.r >= 1 && c.x - button.r <= 3, { cardX: c.x, buttonRight: button.r });
const libIcon = T.rect(d.querySelector("#zen-library-button .toolbarbutton-icon"));
const favicon = T.rect(front.querySelector(".zen-media-focus-button"));
T.check("favicon within 16px of the Library icon (was 22)", favicon.x - libIcon.r <= 16, { favicon: favicon.x, libIconRight: libIcon.r });
T.check("front player's right edge lines up with the tabs", Math.abs(c.r - T.tabBg.r) <= 1, { cardRight: c.r, tabRight: T.tabBg.r });
const play = T.rect(front.querySelector(".zen-media-playpause-button"));
T.play0 = play.cx;
return { rx: Math.round(play.cx), ry: Math.round(play.cy) };
//@shot expanded
//@move $
const T = Services.wm.getMostRecentWindow("navigator:browser").T, { w, d } = T;
await T.sleep(1000);
const [front, back] = ["not([stacked-behind])", "is([stacked-behind])"].map(s => d.querySelector(`#zen-media-controls-toolbar .zen-media-card:${s}`));
const f = T.rect(front), b = T.rect(back);
T.check("hovered players span the tab column", [f, b].every(r => Math.abs(r.x - T.tabBg.x) <= 1 && Math.abs(r.r - T.tabBg.r) <= 1),
  { front: [f.x, f.r], back: [b.x, b.r], tabs: [T.tabBg.x, T.tabBg.r] });
const p = T.rect(front.querySelector(".zen-media-playpause-button"));
T.check("front play/pause doesn't move on hover", Math.abs(p.cx - T.play0) < 0.5, { rest: T.play0, hovered: p.cx });
const xs = card => [".zen-media-focus-button", ".zen-media-previoustrack-button", ".zen-media-playpause-button", ".zen-media-nexttrack-button", ".zen-media-mute-button"]
  .map(s => +T.rect(card.querySelector(s)).cx.toFixed(1));
T.check("favicon and playback buttons line up across the players", xs(front).every((x, i) => Math.abs(x - xs(back)[i]) < 0.5), { front: xs(front), back: xs(back) });
const outline = w.getComputedStyle(front).outlineColor;
T.check("card outline is visible", !/, 0\.1\)$/.test(outline) && outline !== "transparent", outline);
const lib = d.getElementById("zen-library-button"), lr = T.rect(lib), hit = d.elementFromPoint(lr.cx, lr.cy);
T.check("Library still gets its clicks", lib === hit || lib.contains(hit), { hit: hit && (hit.localName + "#" + hit.id) });
return "ok";
//@shot hovered
