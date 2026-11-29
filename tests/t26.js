// Open Zen's space-icon picker and close it without choosing: is the space letter restored?
const w = Services.wm.getMostRecentWindow("navigator:browser");
const d = w.document;
const sleep = ms => new Promise(r => w.setTimeout(r, ms));
const icon = () => d.querySelector("zen-workspace[active] .zen-current-workspace-indicator-icon");
const st = () => ({ text: icon().textContent, noIcon: icon().getAttribute("no-icon") });
const before = st();
w.gZenWorkspaces.changeWorkspaceIcon();
await sleep(700);
const pickerOpen = [...d.querySelectorAll("panel, menupopup")].filter(p => p.state === "open").map(p => p.id || p.localName);
const whileOpen = st();
for (const p of d.querySelectorAll("panel, menupopup")) if (p.state === "open") p.hidePopup();
await sleep(700);
return { modLoaded: !!w.__zenExpandOnHover, before, pickerOpen, whileOpen, afterClosingWithoutChoosing: st() };
