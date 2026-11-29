// What animates during hover-expand/collapse? Lists running CSS transitions/animations
// (property, target, duration) and whether each runs on the compositor.
const MOD = "/home/rishabh/projects/zen-expand-on-hover/";
const win = Services.wm.getMostRecentWindow("navigator:browser");
const d = win.document;
win.__a = { sleep: ms => new Promise(r => win.setTimeout(r, ms)) };
const sss = Cc["@mozilla.org/content/style-sheet-service;1"].getService(Ci.nsIStyleSheetService);
const uri = Services.io.newURI("file://" + MOD + "chrome.css");
if (sss.sheetRegistered(uri, sss.USER_SHEET)) sss.unregisterSheet(uri, sss.USER_SHEET);
sss.loadAndRegisterSheet(uri, sss.USER_SHEET);
if (!win.__zenExpandOnHover) {
  const sb = Cu.Sandbox(win, { sandboxPrototype: win, wantXrays: false });
  Cu.evalInSandbox(await IOUtils.readUTF8(MOD + "expand-on-hover.uc.js"), sb, "latest", "chrome://browser/content/eoh.uc.js", 1);
}
const desc = el => el.id ? "#" + el.id : el.localName + (el.className && typeof el.className === "string" ? "." + el.className.trim().split(/\s+/).slice(0, 2).join(".") : "");
win.__a.watch = () => new Promise(res => {
  const seen = new Map();
  const end = win.performance.now() + 600;
  const tick = () => {
    for (const a of d.getAnimations()) {
      const key = (a.transitionProperty || a.animationName || a.id) + " @ " + desc(a.effect.target);
      if (!seen.has(key)) seen.set(key, { dur: a.effect.getTiming().duration, n: 0, compositor: a.isRunningOnCompositor });
      seen.get(key).n++;
      seen.get(key).compositor ||= a.isRunningOnCompositor;
    }
    win.performance.now() < end ? win.requestAnimationFrame(tick) : res([...seen].map(([k, v]) => `${k} dur=${v.dur} compositor=${v.compositor}`).slice(0, 40));
  };
  win.requestAnimationFrame(tick);
});
return { pending: true };
//@move 900 600
const w = Services.wm.getMostRecentWindow("navigator:browser"); await w.__a.sleep(400); w.__a.p = w.__a.watch(); return 0;
//@move 30 300
const w = Services.wm.getMostRecentWindow("navigator:browser"); const open = await w.__a.p; w.__a.p = null; await w.__a.sleep(300); w.__a.p2 = w.__a.watch(); return { open };
//@move 900 600
const w = Services.wm.getMostRecentWindow("navigator:browser"); return { close: await w.__a.p2 };
