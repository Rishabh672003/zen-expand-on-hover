// The "Add New Container" panel (Firefox's containerCreation-panel) is anchored to the whole sidebar.
// It must show its form at full size and stay on screen, collapsed or hover-expanded.
const T = Services.wm.getMostRecentWindow("navigator:browser").T, { w, d } = T;
T.addTabs(8, "about:robots");
await T.sleep(1500);
T.panel = d.getElementById("containerCreation-panel");
T.openPanel = async () => {
  w.document.getElementById("Browser:AddContainer")?.doCommand?.();
  await T.sleep(1500);
  const p = T.panel, body = d.getElementById("containerCreation-panel-body");
  const r = T.rect(p), b = T.rect(body);
  return { state: p.state, panel: [r.x, r.y, r.w, r.h].map(Math.round), body: [b.x, b.y, b.w, b.h].map(Math.round),
    win: [w.innerWidth, w.innerHeight], expanded: T.expanded() };
};
T.info = await T.openPanel();
return T.info;
//@shot collapsed
const T = Services.wm.getMostRecentWindow("navigator:browser").T;
const i = T.info;
T.check("collapsed: panel open", i.state === "open", i);
T.check("collapsed: form has height", i.body[3] > 100, i);
T.check("collapsed: panel on screen", i.panel[0] >= 0 && i.panel[1] >= 0 && i.panel[0] + i.panel[2] <= i.win[0] && i.panel[1] + i.panel[3] <= i.win[1], i);
T.panel.hidePopup();
await T.sleep(800);
const r = T.rect(T.toolbox());
return { rx: Math.round(r.cx), ry: Math.round(r.y + 300) };
//@move $
const T = Services.wm.getMostRecentWindow("navigator:browser").T;
await T.sleep(1500);
T.info = await T.openPanel();
const i = T.info;
T.check("expanded: overlay open", i.expanded, i);
T.check("expanded: panel open", i.state === "open", i);
T.check("expanded: form has height", i.body[3] > 100, i);
T.check("expanded: panel on screen", i.panel[0] >= 0 && i.panel[1] >= 0 && i.panel[0] + i.panel[2] <= i.win[0] && i.panel[1] + i.panel[3] <= i.win[1], i);
return i;
//@shot expanded
