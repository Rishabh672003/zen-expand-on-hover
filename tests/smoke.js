// Smoke test to run after every Zen update (loads both mods from ~/projects into a headless Zen).
//   python3 tests/mn.py 28555 tests/smoke.js /tmp/smoke
// Every line of the final result should say PASS.
const w = Services.wm.getMostRecentWindow("navigator:browser");
const d = w.document;
const sss = Cc["@mozilla.org/content/style-sheet-service;1"].getService(Ci.nsIStyleSheetService);
const HOME = Services.dirsvc.get("Home", Ci.nsIFile).path;
for (const [dir, js, name] of [["/projects/zen-firefox-themes/", "firefox-themes.uc.js", "__zenFirefoxThemes"], ["/projects/zen-expand-on-hover/", "expand-on-hover.uc.js", "__zenExpandOnHover"]]) {
  const uri = Services.io.newURI("file://" + HOME + dir + "chrome.css");
  if (sss.sheetRegistered(uri, sss.USER_SHEET)) sss.unregisterSheet(uri, sss.USER_SHEET);
  sss.loadAndRegisterSheet(uri, sss.USER_SHEET);
  if (!w[name]) {
    const sb = Cu.Sandbox(w, { sandboxPrototype: w, wantXrays: false });
    Cu.evalInSandbox(await IOUtils.readUTF8(HOME + dir + js), sb, "latest", "chrome://browser/content/" + js, 1);
  }
}
await new Promise(r => w.setTimeout(r, 1500));
// Start from a closed Library (the mod deliberately doesn't expand while it's open).
if (d.querySelector("zen-library[open]")) {
  d.getElementById("cmd_zenToggleLibrary").doCommand();
  await new Promise(r => w.setTimeout(r, 1200));
}
const box = e => e.getBoundingClientRect();
// Only the active space (and essentials): Zen parks other spaces off-screen beside the sidebar,
// so their tabs "move" with its width without ever being seen.
const icons = () => [...d.querySelectorAll(".tabbrowser-tab")]
  .filter(t => t.checkVisibility() && (t.hasAttribute("zen-essential") || t.closest("zen-workspace")?.id === w.gZenWorkspaces.activeWorkspace)).slice(0, 6)
  .map(t => (t.querySelector(".tab-icon-image") || t.querySelector(".tab-icon-stack")))
  .filter(Boolean).map(i => `${Math.round(box(i).x)},${Math.round(box(i).y)}`).join(" ");
w.__smoke = { icons, page: box(d.getElementById("tabbrowser-tabbox")), iconsBefore: icons() };
return { zen: AppConstants.MOZ_APP_VERSION_DISPLAY, modLoaded: !!w.__zenExpandOnHover, notDisabled: !d.documentElement.hasAttribute("zen-eoh-disabled") };
//@move 30 400
const w = Services.wm.getMostRecentWindow("navigator:browser"); const d = w.document; const s = w.__smoke;
await new Promise(r => w.setTimeout(r, 1200));
const page = d.getElementById("tabbrowser-tabbox").getBoundingClientRect();
const ok = c => (c ? "PASS" : "FAIL");
s.r = {
  expands: ok(d.documentElement.hasAttribute("zen-eoh-expanded")),
  overlayWidth: ok(Math.abs(d.getElementById("navigator-toolbox").getBoundingClientRect().width - parseFloat(d.documentElement.style.getPropertyValue("--eoh-expanded-width"))) <= 2),
  pageDidNotMove: ok(page.x === s.page.x && page.width === s.page.width),
  iconsStayPut: ok(s.icons() === s.iconsBefore),
  stillEnabled: ok(!d.documentElement.hasAttribute("zen-eoh-disabled")),
};
d.getElementById("cmd_zenToggleLibrary")?.doCommand();
// 2.5s: at 1.5s the Library could still be sliding in, failing the "page beside it" check.
await new Promise(r => w.setTimeout(r, 2500));
const lib = d.querySelector("zen-library");
if (lib) {
  s.r.libraryCollapsesOverlay = ok(!d.documentElement.hasAttribute("zen-eoh-expanded"));
  s.r.libraryPageBesideIt = ok(Math.abs(d.getElementById("zen-appcontent-wrapper").getBoundingClientRect().x - lib.getBoundingClientRect().right) <= 2);
  d.getElementById("cmd_zenToggleLibrary").doCommand();
  await new Promise(r => w.setTimeout(r, 1200));
}
return "ok";
//@move 900 600
const w = Services.wm.getMostRecentWindow("navigator:browser"); const d = w.document; const s = w.__smoke;
await new Promise(r => w.setTimeout(r, 1200));
const ok = c => (c ? "PASS" : "FAIL");
s.r.collapses = ok(!d.documentElement.hasAttribute("zen-eoh-expanded") && !d.documentElement.hasAttribute("zen-sidebar-expanded"));
s.r.backToSameLayout = ok(s.icons() === s.iconsBefore);
return s.r;
