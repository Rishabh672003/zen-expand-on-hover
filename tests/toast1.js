// Show Zen's "copied URL" toast and report what is drawn on top of it at several points.
const w = Services.wm.getMostRecentWindow("navigator:browser");
const d = w.document;
const { CustomizableUI } = ChromeUtils.importESModule("moz-src:///browser/components/customizableui/CustomizableUI.sys.mjs");
for (const id of ["downloads-button", "zoom-controls"]) if (!CustomizableUI.getPlacementOfWidget(id)) CustomizableUI.addWidgetToArea(id, "nav-bar");
d.getElementById("downloads-button")?.removeAttribute("hidden");
w.gZenUIManager.showToast("zen-copy-urls-confirmation", { l10nArgs: { count: 1 }, timeout: 6000 });
await new Promise(r => w.setTimeout(r, 700));
const toast = d.querySelector("#zen-toast-container .zen-toast");
if (!toast) return "no toast";
const b = toast.getBoundingClientRect();
const top = [];
for (const fx of [0.1, 0.5, 0.9]) {
  const x = b.x + b.width * fx, y = b.y + b.height / 2;
  const el = d.elementFromPoint(x, y);
  top.push(`${Math.round(x)},${Math.round(y)} -> ${el.localName}#${el.id}.${String(el.className).split(" ")[0]}${toast.contains(el) ? " (toast)" : " COVERS TOAST"}`);
}
const chain = []; for (let n = d.getElementById("zen-toast-container"); n && n !== d.documentElement; n = n.parentElement) { const cs = w.getComputedStyle(n); if (cs.zIndex !== "auto" || cs.position !== "static") chain.push(`${n.localName}#${n.id} pos=${cs.position} z=${cs.zIndex}`); }
const nav = d.getElementById("nav-bar"); const navChain = []; for (let n = nav; n && n !== d.documentElement; n = n.parentElement) { const cs = w.getComputedStyle(n); if (cs.zIndex !== "auto") navChain.push(`${n.localName}#${n.id} z=${cs.zIndex}`); }
return { toastBox: [b.x, b.y, b.width, b.height].map(Math.round), topmost: top, toastAncestors: chain, navBarAncestorsWithZ: navChain, mods: { eoh: !!w.__zenExpandOnHover, theme: !!w.__zenFirefoxThemes } };
//@shot toast
