// Space indicator letter/icon: styles and positions collapsed vs hover-expanded.
const w = Services.wm.getMostRecentWindow("navigator:browser");
const d = w.document;
w.__t.ind = () => {
  const el = d.querySelector("zen-workspace[active] .zen-current-workspace-indicator") || d.querySelector(".zen-current-workspace-indicator");
  const out = {};
  for (const sel of [".zen-current-workspace-indicator-stack", ".zen-current-workspace-indicator-icon", ".zen-current-workspace-indicator-name", ".zen-current-workspace-indicator-chevron"]) {
    const e = el.querySelector(sel);
    if (!e) { out[sel] = null; continue; }
    const b = e.getBoundingClientRect(), cs = w.getComputedStyle(e);
    out[sel.replace(".zen-current-workspace-indicator", "")] = `x=${Math.round(b.x)} cx=${Math.round(b.x + b.width / 2)} w=${Math.round(b.width)} disp=${cs.display} op=${cs.opacity} attrs=${[...e.attributes].map(a => a.name + "=" + a.value).join(" ").slice(0, 80)} text="${e.textContent.trim().slice(0, 10)}"`;
  }
  return out;
};
return { collapsed: w.__t.ind() };
//@move 30 400
const w = Services.wm.getMostRecentWindow("navigator:browser"); await w.__t.sleep(700); return { expanded: w.__t.ind() };
//@move 900 600
