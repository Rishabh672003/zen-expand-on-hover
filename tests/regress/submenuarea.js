// The long-press menu's "New Container Tab" submenu has an adaptive activation area (Tanvir et al. 2011):
// it opens with no delay, it stays open while the pointer crosses "New Tab" toward it,
// it closes when the pointer moves away, and a click on "New Tab" in the area still runs New Tab.
const T = Services.wm.getMostRecentWindow("navigator:browser").T, { w, d } = T;
Services.prefs.setBoolPref("privacy.userContext.enabled", true);
await T.sleep(1000);
T.popup = d.getElementById("zenCreateNewPopup");
T.sub = d.getElementById("eoh-new-container-tab");
T.state = () => ({ sub: T.sub.menupopup.state, active: [...T.popup.children].filter(e => e.hasAttribute("_moz-menuactive")).map(e => e.id || e.getAttribute("command")) });
T.open = async () => {
  const btn = [...d.querySelectorAll("#tabs-newtab-button")].find(e => e.checkVisibility());
  T.popup.openPopup(btn, "after_start");
  await T.sleep(700);
  T.row = T.sub.getBoundingClientRect();
  T.sib = T.sub.nextElementSibling.getBoundingClientRect();
  return { rx: Math.round(T.row.x + 40), ry: Math.round(T.row.y + T.row.height / 2) };
};
// A point dx px right of the start point, a fraction f of the way down to the middle of "New Tab".
T.pt = (dx, f) => ({ rx: Math.round(T.row.x + 40 + dx), ry: Math.round(T.row.y + T.row.height / 2 + f * (T.sib.y + T.sib.height / 2 - T.row.y - T.row.height / 2)) });
return await T.open();
//@move $
const T = Services.wm.getMostRecentWindow("navigator:browser").T;
await T.sleep(120);
T.check("submenu opens with no delay", T.sub.menupopup.state === "open", T.state());
await T.sleep(500);
// A straight path from the start point to the last item of the submenu. It crosses New Tab.
const s = T.sub.menupopup.getBoundingClientRect(), a = T.pt(0, 0);
T.line = f => ({ rx: Math.round(a.rx + f * (s.left + 40 - a.rx)), ry: Math.round(a.ry + f * (s.bottom - 12 - a.ry)) });
T.f = [0.15, 0.3, 0.45, 0.6, 1.2].find(f => T.line(f).ry > T.sib.y + 3 && T.line(f).ry < T.sib.bottom - 3);
T.check("the path crosses New Tab", T.f < 1, { sib: [T.sib.y, T.sib.bottom], points: [0.15, 0.3, 0.45, 0.6].map(T.line) });
return T.line(T.f / 3);
//@move $
const T = Services.wm.getMostRecentWindow("navigator:browser").T; await T.sleep(60); return T.line(T.f * 2 / 3);
//@move $
const T = Services.wm.getMostRecentWindow("navigator:browser").T; await T.sleep(60); return T.line(T.f);
//@move $
const T = Services.wm.getMostRecentWindow("navigator:browser").T;
await T.sleep(1000);
T.check("submenu stays open while the pointer crosses New Tab toward it", T.state().sub === "open" && T.state().active[0] === "eoh-new-container-tab", T.state());
T.cmds = [];
T.w.addEventListener("command", e => T.cmds.push(e.target.getAttribute("command") || e.target.id), true);
return T.line(T.f);
//@down $
//@up
const T = Services.wm.getMostRecentWindow("navigator:browser").T;
await T.sleep(400);
T.check("a click on New Tab in the area runs New Tab", T.cmds.includes("cmd_newNavigatorTab") && T.popup.state === "closed", { cmds: T.cmds, popup: T.popup.state });
return await T.open();
//@move $
const T = Services.wm.getMostRecentWindow("navigator:browser").T; await T.sleep(700); return T.pt(-6, 0.4);
//@move $
const T = Services.wm.getMostRecentWindow("navigator:browser").T; await T.sleep(60); return T.pt(-12, 0.8);
//@move $
const T = Services.wm.getMostRecentWindow("navigator:browser").T; await T.sleep(60); return T.pt(-18, 1);
//@move $
const T = Services.wm.getMostRecentWindow("navigator:browser").T;
await T.sleep(1000);
T.check("submenu closes when the pointer moves away from it", T.state().sub === "closed" && T.state().active[0] === "cmd_newNavigatorTab", T.state());
T.popup.hidePopup();
