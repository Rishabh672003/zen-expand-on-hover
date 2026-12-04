// Pressing a tab shrinks it like stock Zen (default), and doesn't with disable-click-animation.
const T = Services.wm.getMostRecentWindow("navigator:browser").T, { w } = T;
const PREF = "mod.expand-on-hover.disable-click-animation";
const tab = T.addTabs(2)[1];
await T.sleep(800);
InspectorUtils.addPseudoClassLock(tab, ":active");
await T.sleep(400);
const pressed = w.getComputedStyle(tab).scale;
Services.prefs.setBoolPref(PREF, true);
await T.sleep(400);
const pressedDisabled = w.getComputedStyle(tab).scale;
InspectorUtils.removePseudoClassLock(tab, ":active");
Services.prefs.clearUserPref(PREF);
T.check("pressed tab shrinks by default", pressed !== "none" && parseFloat(pressed) < 1, pressed);
T.check("no shrink with disable-click-animation", pressedDisabled === "none" || parseFloat(pressedDisabled) === 1, pressedDisabled);
return { pressed, pressedDisabled };
