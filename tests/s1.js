// Install the mod through Sine's own Manager.installMod(); only the two network calls
// (theme.json fetch, repo zip download) are redirected to the local copy of the mod.
const ZIP = "/tmp/claude-1000/-home-rishabh-projects-zen-expand-on-hover/51090d5e-e9fd-45c7-bb0d-6a0478937823/scratchpad/modzip/mod.zip";
const THEME = "/home/rishabh/projects/zen-expand-on-hover/theme.json";
const manager = ChromeUtils.importESModule("chrome://userscripts/content/core/manager.sys.mjs").default;
const ucAPI = ChromeUtils.importESModule("chrome://userscripts/content/utils/uc_api.sys.mjs").default;
const utils = ChromeUtils.importESModule("chrome://userscripts/content/core/utils.sys.mjs").default;
const origFetch = ucAPI.fetch, origUnpack = ucAPI.unpackRemoteArchive;
const seen = [];
ucAPI.fetch = async url => { seen.push(url); if (url.endsWith("theme.json")) return JSON.parse(await IOUtils.readUTF8(THEME)); return origFetch.call(ucAPI, url); };
ucAPI.unpackRemoteArchive = async opts => { seen.push(opts.url); return origUnpack.call(ucAPI, { ...opts, url: "file://" + ZIP }); };
let err = null;
try { await manager.installMod("local/zen-expand-on-hover", null, true); } catch (e) { err = String(e) + " " + e.stack; }
ucAPI.fetch = origFetch; ucAPI.unpackRemoteArchive = origUnpack;
const mods = await utils.getMods().catch(e => String(e));
const scripts = await utils.getScripts({ href: "chrome://browser/content/browser.xhtml", mods, onlyEnabled: true }).catch(e => String(e));
return { err, seen, mod: mods["zen-expand-on-hover"], scriptsForBrowserWindow: Object.keys(scripts), allowUnsafeJS: utils.allowUnsafeJS,
  files: await IOUtils.getChildren(utils.getModFolder("zen-expand-on-hover")).catch(e => String(e)) };
