// Icons must not move at any point of the open/close animation (not just at the end).
const w = Services.wm.getMostRecentWindow("navigator:browser");
const g = w.gBrowser;
w.__a.icons = () => g.visibleTabs.slice(0, 12).map(t => { const b = t.querySelector(".tab-icon-image").getBoundingClientRect(); return `${Math.round(b.x)},${Math.round(b.y)}`; }).join(" ");
// a previous test's hover may still be closing: wait for a full collapse before the baseline
for (let i = 0; i < 30 && w.document.documentElement.hasAttribute("zen-eoh-expanded"); i++) await w.__a.sleep(100);
await w.__a.sleep(300);
w.__a.c0 = w.__a.icons();
w.__a.res = {};
w.__a.at = (label, t) => { for (const a of w.document.getAnimations()) if (/^eoh-/.test(a.animationName || "")) { a.pause(); a.currentTime = t; } w.__a.res[label] = w.__a.icons() === w.__a.c0 ? "same" : "MOVED " + w.__a.icons(); };
return 1;
//@move 30 300
const w = Services.wm.getMostRecentWindow("navigator:browser");
await w.__a.sleep(230);
for (const t of [0, 40, 80, 120, 160, 200]) { w.__a.at("open@" + t, t); await w.__a.sleep(20); }
for (const a of w.document.getAnimations()) if (/^eoh-/.test(a.animationName || "")) a.finish();
return 0;
//@move 900 600
const w = Services.wm.getMostRecentWindow("navigator:browser");
await w.__a.sleep(260);
for (const t of [0, 40, 80, 120]) { w.__a.at("close@" + t, t); await w.__a.sleep(20); }
for (const a of w.document.getAnimations()) if (/^eoh-/.test(a.animationName || "")) a.play();
await w.__a.sleep(500);
return w.__a.res;
