// A tab playing sound (or muted) keeps its speaker badge on the favicon when expanded, like
// Firefox's expand-on-hover. Zen used to swap the badge for a button after the favicon, moving
// the speaker and pushing the title right.
const T = Services.wm.getMostRecentWindow("navigator:browser").T;
const tabs = T.addTabs(3, "about:robots");
await T.sleep(1500);
tabs[0].setAttribute("soundplaying", "true");
tabs[1].setAttribute("muted", "true");
await T.sleep(500);
T.tabs = tabs;
T.spot = t => { const o = t.querySelector(".tab-icon-overlay"); return o.checkVisibility() ? [+T.rect(o).x.toFixed(1), +T.rect(o).y.toFixed(1)] : null; };
T.before = tabs.slice(0, 2).map(T.spot);
T.check("badges shown when collapsed", T.before.every(Boolean), T.before);
return T.before;
//@move 30 300
const T = Services.wm.getMostRecentWindow("navigator:browser").T;
await T.sleep(1500);
T.check("expanded", T.expanded());
["playing", "muted"].forEach((name, i) => {
  const now = T.spot(T.tabs[i]);
  T.check(`${name}: badge stays put`, !!now && now.every((v, k) => Math.abs(v - T.before[i][k]) < 0.5), { before: T.before[i], now });
  T.check(`${name}: no separate speaker button`, !T.tabs[i].querySelector(".tab-audio-button").checkVisibility());
});
const labelX = t => Math.round(T.rect(t.querySelector(".tab-label-container")).x);
T.check("titles line up with a silent tab's", labelX(T.tabs[0]) === labelX(T.tabs[2]) && labelX(T.tabs[1]) === labelX(T.tabs[2]),
  T.tabs.map(labelX));
// The badge's glyph must stand out from its disc (it used to be white on white on light themes).
const lum = p => 0.2126 * p[0] + 0.7152 * p[1] + 0.0722 * p[2];
for (const dark of [0, 1]) {
  Services.prefs.setIntPref("ui.systemUsesDarkTheme", dark);
  await T.sleep(1200);
  for (const [i, name] of [[0, "playing"], [1, "muted"]]) {
    const r = T.rect(T.tabs[i].querySelector(".tab-icon-overlay"));
    const l = (await T.pixels(r.x + 3, r.y + 3, r.w - 6, r.h - 6)).map(lum);
    const spread = Math.round(Math.max(...l) - Math.min(...l));
    T.check(`${dark ? "dark" : "light"}: ${name} badge glyph visible`, spread >= 100, { spread });
  }
}
return T.tabs.map(labelX);
