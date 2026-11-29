// What animates the space name (workspace indicator) after expanding? Timeline per frame.
const w = Services.wm.getMostRecentWindow("navigator:browser");
const d = w.document;
w.__t.t17 = () => new Promise(res => {
  const log = [];
  const t0 = w.performance.now();
  const end = t0 + 900;
  const ind = () => d.querySelector("zen-workspace[active] .zen-current-workspace-indicator") || d.querySelector(".zen-current-workspace-indicator");
  const tick = now => {
    const el = ind();
    const name = el?.querySelector(".zen-current-workspace-indicator-name");
    const anims = d.getAnimations().filter(a => el && (el === a.effect.target || el.contains(a.effect.target)));
    const desc = anims.map(a => `${a.animationName || a.transitionProperty}@${a.effect.target.className?.split?.(" ")[0] || a.effect.target.localName}:${Math.round(a.currentTime)}`).join(",");
    const op = name ? w.getComputedStyle(name).opacity : "-";
    const vis = name ? (name.checkVisibility() ? "vis" : "hidden") : "-";
    const txt = name?.textContent;
    log.push(`${Math.round(now - t0)} op=${(+op).toFixed(2)} ${vis} "${txt}" ${desc}`);
    now < end ? w.requestAnimationFrame(tick) : res(log.filter((l, i) => i === 0 || l.split(" ").slice(1).join(" ") !== log[i - 1].split(" ").slice(1).join(" ")));
  };
  w.requestAnimationFrame(tick);
});
return 1;
//@move 900 600
const w = Services.wm.getMostRecentWindow("navigator:browser"); await w.__t.sleep(600); w.__t.p17 = w.__t.t17(); return 0;
//@move 30 400
const w = Services.wm.getMostRecentWindow("navigator:browser"); return await w.__t.p17;
//@move 900 600
