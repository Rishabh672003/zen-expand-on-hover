//@move 900 600
const w = Services.wm.getMostRecentWindow("navigator:browser"); await w.__p.sleep(600); return 0;
//@move 30 400
const w = Services.wm.getMostRecentWindow("navigator:browser"); await w.__p.sleep(250);
const c = {}; for (const a of w.document.getAnimations()) { const t = a.effect.target; const k = (a.transitionProperty || a.animationName) + " @ " + (t.localName) + "." + String(t.className||"").split(" ")[0] + (a.effect.pseudoElement || ""); c[k] = (c[k]||0)+1; }
return Object.entries(c).sort((a,b)=>b[1]-a[1]).slice(0,12);
//@move 900 600
