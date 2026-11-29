const w = Services.wm.getMostRecentWindow("navigator:browser"); const d = w.document; Services.prefs.setBoolPref("zen.view.sidebar-expanded", true); await new Promise(r => w.setTimeout(r, 800));
const tab = w.gBrowser.visibleTabs.find(t => !t.pinned && !t.hasAttribute("zen-essential") && t.checkVisibility()); const label = tab.querySelector(".tab-label-container"); const b = label.getBoundingClientRect();
label.dispatchEvent(new w.MouseEvent("dblclick", { bubbles: true, cancelable: true, clientX: b.x + 20, clientY: b.y + b.height/2, detail: 2, view: w }));
await new Promise(r => w.setTimeout(r, 400)); const input = d.getElementById("tab-label-input"); const started = !!input; if (input) input.dispatchEvent(new w.KeyboardEvent("keydown", { key: "Escape", bubbles: true }));
Services.prefs.setBoolPref("zen.view.sidebar-expanded", false); await new Promise(r => w.setTimeout(r, 600)); return { pinnedOpenDblclickRenames: started };
