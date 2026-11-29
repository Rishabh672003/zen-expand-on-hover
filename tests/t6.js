// Prefs: disable-animation (CSS -moz-pref), enabled=false, open-delay=0
const win = Services.wm.getMostRecentWindow("navigator:browser");
Services.prefs.setBoolPref("mod.expand-on-hover.disable-animation", true);
Services.prefs.setStringPref("mod.expand-on-hover.open-delay", "0");
await win.__t.sleep(200);
return "set";
//@move 30 400
const win = Services.wm.getMostRecentWindow("navigator:browser");
await win.__t.sleep(30);
const tb = win.document.getElementById("navigator-toolbox");
const r = { P1_instantOpen: win.__t.info().eoh, P2_animationWhenDisabled: win.getComputedStyle(tb).animationName };
Services.prefs.setBoolPref("mod.expand-on-hover.disable-animation", false);
await win.__t.sleep(100);
r.P2_animationWhenEnabled = win.getComputedStyle(tb).animationName;
Services.prefs.setBoolPref("mod.expand-on-hover.enabled", false);
await win.__t.sleep(200);
r.P3_disabledWhileOpen_resets = win.__t.info().eoh === null && win.__t.info().zen === null;
return r;
//@move 900 600
//@move 30 400
const win = Services.wm.getMostRecentWindow("navigator:browser");
await win.__t.sleep(500);
const r = { P3_staysCollapsedWhenDisabled: win.__t.info().eoh === null };
Services.prefs.setBoolPref("mod.expand-on-hover.enabled", true);
Services.prefs.clearUserPref("mod.expand-on-hover.open-delay");
return r;
//@move 900 600
