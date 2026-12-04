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
return T.tabs.map(labelX);
