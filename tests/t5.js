// T7: reversed window buttons layout (left sidebar). Zen picks this per platform; emulate via attribute.
const win = Services.wm.getMostRecentWindow("navigator:browser");
win.document.documentElement.setAttribute("zen-window-buttons-reversed", "true");
await win.__t.sleep(500);
return { T7_collapsed: win.__t.info() };
//@shot 7a-reversed-collapsed
//@move 30 400
const win = Services.wm.getMostRecentWindow("navigator:browser");
await win.__t.sleep(600);
return { T7_expanded: win.__t.info() };
//@shot 7b-reversed-expanded
//@move 900 600
const win = Services.wm.getMostRecentWindow("navigator:browser");
await win.__t.sleep(600);
win.document.documentElement.removeAttribute("zen-window-buttons-reversed");
await win.__t.sleep(300);
return win.__t.info();
