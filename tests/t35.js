//@move 900 600
const w = Services.wm.getMostRecentWindow("navigator:browser"); await new Promise(r => w.setTimeout(r, 1000)); return w.document.documentElement.getAttribute("zen-eoh-expanded");
//@move 30 39
const w = Services.wm.getMostRecentWindow("navigator:browser"); await new Promise(r => w.setTimeout(r, 700)); return { y39_opens: w.document.documentElement.getAttribute("zen-eoh-expanded") };
//@move 900 600
const w = Services.wm.getMostRecentWindow("navigator:browser"); await new Promise(r => w.setTimeout(r, 1000)); return 1;
//@move 6 30
const w = Services.wm.getMostRecentWindow("navigator:browser"); await new Promise(r => w.setTimeout(r, 1500)); return { band_stays_closed: w.document.documentElement.getAttribute("zen-eoh-expanded") };
//@move 900 600
