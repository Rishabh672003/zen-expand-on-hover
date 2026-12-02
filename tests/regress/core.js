// Hover expands an overlay of the configured width, the page and the favicons stay put,
// leaving collapses back to the identical layout.
const T = Services.wm.getMostRecentWindow("navigator:browser").T, { w, d, g } = T;
const tabs = T.addTabs(6);
await T.sleep(800);
g.pinTab(tabs[0]);
w.gZenPinnedTabManager.addToEssentials(tabs[1]);
await T.sleep(800);
const icons = () => [...d.querySelectorAll(".tabbrowser-tab")]
  .filter(t => t.checkVisibility() && (t.hasAttribute("zen-essential") || t.closest("zen-workspace")?.id === w.gZenWorkspaces.activeWorkspace)).slice(0, 6)
  .map(t => t.querySelector(".tab-icon-image") || t.querySelector(".tab-icon-stack")).filter(Boolean)
  .map(i => { const r = i.getBoundingClientRect(); return `${Math.round(r.x)},${Math.round(r.y)}`; }).join(" ");
T.icons = icons;
T.page = T.rect(d.getElementById("tabbrowser-tabbox"));
T.iconsBefore = icons();
T.check("collapsed at start", !T.expanded());
return T.iconsBefore;
//@move 30 400
const T = Services.wm.getMostRecentWindow("navigator:browser").T, { d } = T;
await T.sleep(1200);
const page = T.rect(d.getElementById("tabbrowser-tabbox"));
const want = parseFloat(d.documentElement.style.getPropertyValue("--eoh-expanded-width"));
T.check("expands on hover", T.expanded());
T.check("overlay reaches its width", Math.abs(T.rect(T.toolbox()).w - want) <= 2, { got: T.rect(T.toolbox()).w, want });
T.check("page does not move or resize", page.x === T.page.x && page.w === T.page.w, { before: T.page, now: page });
T.check("favicons stay put", T.icons() === T.iconsBefore, { before: T.iconsBefore, now: T.icons() });
T.check("mod still enabled", !d.documentElement.hasAttribute("zen-eoh-disabled"));
return "ok";
//@move 900 600
const T = Services.wm.getMostRecentWindow("navigator:browser").T, { d } = T;
await T.sleep(1200);
T.check("collapses on leave", !T.expanded() && !d.documentElement.hasAttribute("zen-sidebar-expanded"));
T.check("same layout after collapse", T.icons() === T.iconsBefore, { before: T.iconsBefore, now: T.icons() });
return "ok";
