// ==UserScript==
// @name           Zen Expand on Hover
// @description    Expands Zen's collapsed vertical sidebar as an overlay while hovered, like Firefox's "expand sidebar on hover".
// @include        main
// ==/UserScript==

// How it works: instead of re-styling the collapsed sidebar, we temporarily set the same
// attributes Zen sets for its expanded sidebar (Zen's own space-creation flow does this too),
// so spaces, essentials, pinned tabs and folders all render with Zen's own expanded styles.
// chrome.css then turns that expanded sidebar into an overlay so the web page never resizes.
(() => {
  if (window.__zenExpandOnHover || location.href !== "chrome://browser/content/browser.xhtml") {
    return;
  }
  window.__zenExpandOnHover = true;

  const PREF = "mod.expand-on-hover.";
  // Close animation length: --eoh-close-duration in chrome.css (160ms, or the chosen
  // "animation-duration"), plus a frame of slack before the expanded state is dropped.
  const closeAnimationMs = () => {
    const ms = parseInt(Services.prefs.getStringPref(PREF + "animation-duration", "default"), 10);
    return (Number.isFinite(ms) ? ms : 160) + 10;
  };
  // Root attributes Zen sets while an interaction in the sidebar is in progress.
  const HOLD_ATTRS = ["zen-renaming-tab", "zen-creating-workspace"];
  // Root attributes that mean "the sidebar layout is changing under us": drop our state.
  const RESET_ATTRS = ["zen-compact-mode", "customizing", "inDOMFullscreen"];

  const root = document.documentElement;
  let toolbox;
  let state = "collapsed"; // collapsed | expanded | closing
  let timer = 0;
  let dragging = false;
  let suppressUntilLeave = false; // set when the user toggles the sidebar while hovering
  const openPopups = new Set();

  // Fail safe. The mod leans on Zen internals that an update can change, so:
  //  - any error in its handlers resets the sidebar to Zen's collapsed state (never half-open);
  //  - repeated errors, or a layout check failing (see checkLayout), switch the mod off for the
  //    rest of the session: [zen-eoh-disabled] hands the sidebar back to Zen entirely.
  let brokenReason = null;
  let errors = 0;
  function standDown(reason, error) {
    brokenReason = reason;
    console.error(`[expand-on-hover] ${reason}; switched off until Zen restarts. Please report it.`, error ?? "");
    try {
      finishCollapse();
    } catch {}
    root.setAttribute("zen-eoh-disabled", "true");
    notifyStoodDown();
  }
  // A one-time Zen toast, so hover doesn't just stop working without a word. Zen's toasts take
  // Fluent ids; show() builds the element synchronously, so the label is swapped for plain text.
  function notifyStoodDown() {
    try {
      const id = "zen-eoh-switched-off";
      window.gZenUIManager.showToast(id, { descriptionId: id + "-why", timeout: 30000 });
      const toast = [...document.getElementById("zen-toast-container").children].find(t => t._messageId === id);
      const [title, why] = toast.querySelectorAll("label");
      for (const [el, text] of [
        [title, "Expand on Hover turned off"],
        [why, "The sidebar didn't behave as expected. Restart Zen to try again."],
      ]) {
        el.removeAttribute("data-l10n-id");
        el.removeAttribute("data-l10n-args");
        el.textContent = text;
      }
    } catch {} // the console message above still says why
  }
  const guard = fn => function (...args) {
    if (brokenReason) {
      return undefined;
    }
    try {
      return fn.apply(this, args);
    } catch (e) {
      console.error("[expand-on-hover]", e);
      try {
        finishCollapse();
      } catch {}
      if (++errors >= 3) {
        standDown("repeated errors (a Zen update may have changed the sidebar)", e);
      }
      return undefined;
    }
  };

  const intPref = (name, fallback) => {
    const v = parseInt(Services.prefs.getStringPref(PREF + name, ""), 10);
    return Number.isFinite(v) && v >= 0 ? v : fallback;
  };
  const animate = () =>
    !Services.prefs.getBoolPref(PREF + "disable-animation", false) &&
    !window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  function eligible() {
    return (
      !brokenReason &&
      Services.prefs.getBoolPref(PREF + "enabled", true) &&
      Services.prefs.getBoolPref("zen.tabs.vertical", true) &&
      !Services.prefs.getBoolPref("zen.view.sidebar-expanded", false) &&
      !window.gZenCompactModeManager?.preference &&
      !root.hasAttribute("customizing") &&
      root.getAttribute("inDOMFullscreen") !== "true" &&
      !root.hasAttribute("zen-creating-workspace") &&
      !customElements.get("zen-library")?.isLibrarySlightlyOpen
    );
  }

  // Zen's Library measures the sidebar width when it opens and shifts the page by
  // (library width - sidebar width). Opened from the hovered sidebar, it measured the 260px
  // overlay instead of the collapsed strip and left the page half under the library. Collapse
  // instantly before it measures (it waits for a layout flush first, so this lands in time).
  function hookLibrary() {
    const collapseNow = () => {
      if (state !== "collapsed") {
        finishCollapse();
      }
    };
    // Fallback if Zen renames the methods wrapped below: collapse once the library is marked
    // open (later than ideal, but the overlay never stays on top of it).
    const library = document.querySelector("zen-library");
    if (library) {
      new MutationObserver(guard(collapseNow)).observe(library, { attributes: true, attributeFilter: ["open"] });
    }
    customElements.whenDefined("zen-library").then(Lib => {
      collapseNow(); // the first open defines the element just before animating
      mirrorLibraryProgress(Lib);
      for (const name of ["animateProgress", "startSwipe"]) {
        const original = Lib[name];
        if (typeof original !== "function" || original.__eohWrapped) {
          continue;
        }
        const safeCollapse = guard(collapseNow); // never let the mod break Zen's own call
        const wrapped = function (target) {
          if (name === "startSwipe" || target > 0) {
            safeCollapse();
          }
          return original.apply(this, arguments);
        };
        wrapped.__eohWrapped = true;
        Lib[name] = wrapped;
      }
    });
  }

  // Option "Library opens from the right" (with "Library floats"): Zen always slides the
  // Library in from the sidebar's side, with an inline transform per animation frame. Copy
  // its open progress (0..1) into --eoh-library-progress so chrome.css can slide it in from
  // the right instead. If Zen changes this setter, the option just does nothing.
  function mirrorLibraryProgress(Lib) {
    const desc = Object.getOwnPropertyDescriptor(Lib.prototype, "openProgress");
    if (!desc?.set || !desc.get || desc.set.__eohWrapped) {
      return;
    }
    const copy = guard((el, value) => {
      const v = Number(value);
      if (Number.isFinite(v)) {
        el.style.setProperty("--eoh-library-progress", String(Math.min(1, Math.max(0, v))));
      }
    });
    const set = function (value) {
      desc.set.call(this, value);
      copy(this, value);
    };
    set.__eohWrapped = true;
    Object.defineProperty(Lib.prototype, "openProgress", { ...desc, set });
  }

  const hovered = () => toolbox.matches(":hover");

  // Things that must keep the overlay open even when the pointer is outside it.
  function held() {
    // Prune popups that went away without a popuphidden (e.g. removed from the DOM).
    for (const p of openPopups) {
      if (!p.isConnected || (p.state !== "open" && p.state !== "showing")) {
        openPopups.delete(p);
      }
    }
    return (
      openPopups.size > 0 ||
      dragging ||
      gBrowser.tabContainer.hasAttribute("movingtab") ||
      HOLD_ATTRS.some(a => root.hasAttribute(a))
    );
  }

  function clearTimer() {
    clearTimeout(timer);
    timer = 0;
  }

  function setZenExpanded(on) {
    for (const el of [root, toolbox]) {
      on ? el.setAttribute("zen-sidebar-expanded", "true") : el.removeAttribute("zen-sidebar-expanded");
    }
    gBrowser.tabContainer.toggleAttribute("expanded", on);
  }

  function expand() {
    clearTimer();
    if (state === "expanded") {
      return;
    }
    if (state === "closing") {
      root.removeAttribute("zen-eoh-closing");
      state = "expanded";
      return;
    }
    // Something else (Zen itself) already expanded the sidebar: leave it alone.
    if (!eligible() || root.hasAttribute("zen-sidebar-expanded")) {
      return;
    }
    // Read sizes before flipping attributes (layout is clean here, so these reads are cheap),
    // then make all writes together: one style + layout pass at the next refresh.
    const collapsedWidth = toolbox.getBoundingClientRect().width;
    const minWidth = parseFloat(toolbox.style.getPropertyValue("--zen-toolbox-min-width")) || 0;
    const maxWidth = parseFloat(toolbox.style.maxWidth) || Infinity;
    const savedWidth = parseFloat(toolbox.style.width) || 250;
    // Hover width: a fixed width (Firefox-like by default) or Zen's own saved sidebar width.
    const widthPref = parseInt(Services.prefs.getStringPref(PREF + "width", "260"), 10);
    const targetWidth = Number.isFinite(widthPref) ? widthPref : Math.min(savedWidth, maxWidth);
    const expandedWidth = Math.max(minWidth, targetWidth, collapsedWidth);
    const rootStyle = getComputedStyle(root);
    const padding = rootStyle.getPropertyValue("--zen-toolbox-padding").trim() || "6px";
    // Collapsed geometry that chrome.css pins so icons don't move ("keep icons in place").
    const indicatorHeight = rootStyle.getPropertyValue("--zen-workspace-indicator-height").trim();
    const essentials = [...document.querySelectorAll(".zen-essentials-container")].find(e => e.checkVisibility());
    const essentialsRect = essentials?.getBoundingClientRect();
    const essentialsMinHeight = essentials && getComputedStyle(essentials).getPropertyValue("--tab-min-height").trim();
    const contentBefore = webArea()?.getBoundingClientRect();
    // Collapsed, Zen stacks the bottom buttons (Library, spaces, new) in a column; expanded, it
    // lays them out in one row. chrome.css keeps the bar at its collapsed height so the tab list
    // above never changes size and the New Tab "+" and bottom buttons don't move.
    const foot = document.getElementById("zen-sidebar-foot-buttons");
    const footHeight = foot?.getBoundingClientRect().height;
    // chrome.css lays the media player beside the bottom button; it is positioned against the
    // tab-list box above the buttons, so it needs how far below that box's end the last one ends.
    const footButtons = foot ? [...foot.children].filter(b => b.localName === "toolbarbutton" && visible(b)) : [];
    const lastFootButton = footButtons.at(-1);
    const tabsBox = document.getElementById("TabsToolbar-customization-target");
    const mediaDrop = lastFootButton && tabsBox &&
      lastFootButton.getBoundingClientRect().bottom - tabsBox.getBoundingClientRect().bottom;

    // Each kind of row gets different inline padding/offsets when expanded; chrome.css shifts
    // each back by its own amount so every icon stays put horizontally. (Left sidebar only:
    // on the right the overlay grows leftwards, so x can't be preserved.)
    const pinX = keepIconsInPlace() && root.getAttribute("zen-right-side") !== "true";
    // Zen's collapsed tab list can sit scrolled sideways by a few px (its content is slightly
    // wider than the strip). Widening resets that, so remember it: the shift compensates for
    // it while expanded, and finishCollapse() puts it back so the collapsed view is unchanged.
    const scroller = tabListScroller();
    const scrollLeft = scroller?.scrollLeft || 0;
    scrollState = scroller ? {
      scroller, left: scrollLeft, top: scroller.scrollTop, shifted: 0, room: 0,
      overflowing: scroller.getRootNode().host?.hasAttribute("overflowing"), openedAt: performance.now(),
    } : null;
    // Height before the change, so the observer's first report for a newly observed list
    // (which comes after the change) is anchored too.
    if (scroller && !lastHeight.has(scroller)) {
      lastHeight.set(scroller, scroller.clientHeight);
    }
    const before = pinX ? measureRows() : [];
    setVars({
      "--eoh-collapsed-width": `${collapsedWidth}px`,
      "--eoh-expanded-width": `${expandedWidth}px`,
      "--eoh-collapsed-padding": padding,
      "--eoh-indicator-height": indicatorHeight || null,
      // Expanded essentials span the card, minus whatever the collapsed box left out.
      "--eoh-essentials-gap": essentialsRect ? `${Math.max(0, collapsedWidth - essentialsRect.width)}px` : null,
      "--eoh-essentials-min-height": essentialsMinHeight || null,
      "--eoh-foot-height": footHeight ?`${footHeight}px` : null,
      "--eoh-media-drop": mediaDrop ? `${Math.round(mediaDrop)}px` : null,      // Hovered, the player widens over the bottom button only when it is the only one: a
      // stacked second button would sit on the player's upper rows (and leaves room above anyway).
      "--eoh-media-widen": footButtons.length > 1 ? "0" : null,
      ...(pinX ? shiftVars(scrollLeft) : {}),
    });
    root.setAttribute("zen-eoh-expanded", "true");
    setZenExpanded(true);
    state = "expanded";

    // Let tab rows reach the card's right edge: no scrollbar gutter while hover-expanded
    // (wheel/trackpad scrolling still works; an inline style beats Zen's rule, which a user
    // sheet can't reach through ::part), and no leftover sideways scroll. Both are undone in
    // finishCollapse().
    if (scroller) {
      // !important: a ::part() rule from outside the shadow tree beats a normal inline style.
      scroller.style.setProperty("scrollbar-width", "none", "important");
      // Use the value read before the change: reading it now would force a layout. Writing
      // does force one, but it replaces the layout the next frame would do anyway. Instant,
      // because this scroll box scrolls smoothly by default.
      if (scrollLeft) {
        scroller.scrollTo({ left: 0, behavior: "instant" });
      }
      anchorObserver.observe(scroller);
    }

    window.requestIdleCallback(guard(() => checkLayout(contentBefore, expandedWidth)), { timeout: 500 });

    syncCardBackground();
    scheduleNewTabBackground(); // the row's background now copies the card's
    if (!pinX) {
      return;
    }
    // The drift is a property of Zen's styles, so measure it once and reuse it: a forced
    // layout of the whole tab list on every hover would cost a frame. Later expands re-check
    // it when the browser is idle (layout is clean then, so the read is cheap) and correct it
    // if a theme, Zen update or a newly visible kind of row changed it.
    const correct = () => {
      if (state !== "expanded") {
        return;
      }
      for (const { key, el, x, edge, anchor, y } of before) {
        if (!el.isConnected || !visible(el)) {
          continue;
        }
        const now = edge ? el.getBoundingClientRect().x : centerX(el);
        const delta = anchor ? y - (centerY(el) - topY(anchor)) : x - now;
        shiftCache[key] = Math.round(appliedShift(key) + delta);
      }
      setVars(shiftVars(scrollLeft));
    };
    // First time a row kind is seen, correct right away so icons don't start out of place.
    // Either way re-check once the browser is idle: Zen sometimes nudges the layout again
    // after reacting to the new width, and the idle read catches that.
    if (!before.every(({ key }) => key in shiftCache)) {
      correct();
    }
    window.requestIdleCallback(guard(correct), { timeout: 300 });
  }

  // The web page area: it must never move or resize when the overlay opens.
  const webArea = () => document.getElementById("tabbrowser-tabbox");

  // The mod's contract with Zen, checked once the overlay is open (at idle, when layout is
  // clean and the reads are cheap): the overlay reached its width, and the web page didn't
  // move or resize. If a Zen update breaks either, switch off rather than mangle the window.
  function checkLayout(contentBefore, expandedWidth) {
    if (state !== "expanded") {
      return;
    }
    const width = toolbox.getBoundingClientRect().width;
    const content = webArea()?.getBoundingClientRect();
    const moved = contentBefore && content &&
      (Math.abs(content.x - contentBefore.x) > 1 || Math.abs(content.width - contentBefore.width) > 1);
    if (moved) {
      standDown(`the web page moved when the sidebar expanded (x ${contentBefore.x} -> ${content.x}, width ${contentBefore.width} -> ${content.width})`);
    } else if (Math.abs(width - expandedWidth) > 2) {
      standDown(`the sidebar didn't expand as expected (width ${width}, expected ${expandedWidth})`);
    }
  }

  // Rows whose icons must not move, each with a reference element measured before and after
  // expanding. chrome.css applies the matching variable to every row of that kind.
  // (Zen's collapsed layout doesn't line these kinds up with each other, so each gets its own.)
  const tabIcons = filter => () => gBrowser.visibleTabs
    .filter(t => !t.hasAttribute("zen-essential") && !t.hasAttribute("zen-empty-tab") && filter(t))
    .map(t => t.querySelector(".tab-icon-image") || t.querySelector(".tab-icon-stack"));
  const inSplit = t => !!t.closest("tab-group[split-view-group]");
  const inFolder = t => !!t.closest("zen-folder") && !inSplit(t);
  const ROWS = [
    // The essentials box changes width when expanded, so align its left edge, not its centre.
    ["--eoh-essentials-shift", () => [...document.querySelectorAll(".zen-essentials-container")], { edge: true }],
    ["--eoh-essential-icon-shift", () => gBrowser.visibleTabs
      .filter(t => t.hasAttribute("zen-essential"))
      .map(t => t.querySelector(".tab-icon-image") || t.querySelector(".tab-icon-stack"))],
    ["--eoh-icon-shift", tabIcons(t => !t.pinned && !inFolder(t) && !inSplit(t))],
    ["--eoh-pinned-shift", tabIcons(t => t.pinned && !inFolder(t) && !inSplit(t))],
    ["--eoh-folder-tab-shift", tabIcons(inFolder)],
    ["--eoh-split-shift", tabIcons(inSplit)],
    ["--eoh-folder-shift", () => [...toolbox.querySelectorAll("zen-folder > .tab-group-label-container > .tab-group-folder-icon")]],
    ["--eoh-indicator-shift", () => [...toolbox.querySelectorAll(".zen-current-workspace-indicator-icon")]],
    // Bottom buttons: chrome.css keeps Zen's collapsed column, but left-aligned in the wider bar
    // instead of centred in the strip, which can differ by a pixel.
    ["--eoh-foot-shift", () => [...toolbox.querySelectorAll("#zen-sidebar-foot-buttons > toolbarbutton .toolbarbutton-icon")]],
    // The New Tab button can also sit at a different height in its row when expanded. Its
    // vertical drift is measured against its own row, so neither scrolling nor the row being
    // stuck to the list's bottom (chrome.css) can skew it.
    ["--eoh-newtab-shift", () => [...toolbox.querySelectorAll("#tabs-newtab-button > .toolbarbutton-icon")],
      { yAgainst: el => el.closest("#tabbrowser-arrowscrollbox-periphery") }],
  ];
  const shiftCache = {}; // var name -> px, measured on the first expand that shows that row

  const visible = el => el.checkVisibility() && el.getBoundingClientRect().width > 0;
  // Centres, not edges: some icon boxes change their padding between collapsed and expanded
  // (the New Tab "+" box is 36px wide collapsed, 16px expanded), so only the centre tracks
  // where the visible icon actually is.
  const centerX = el => { const r = el.getBoundingClientRect(); return r.x + r.width / 2; };
  const centerY = el => { const r = el.getBoundingClientRect(); return r.y + r.height / 2; };
  // Row anchors are measured from their top edge: chrome.css grows the New Tab row at the
  // bottom while media controls show, which would move its centre.
  const topY = el => el.getBoundingClientRect().y;

  // First visible reference element of each row kind, with its collapsed x position. It must
  // sit inside the collapsed strip: other spaces keep copies of these rows off-screen.
  function measureRows() {
    const strip = toolbox.getBoundingClientRect();
    const onStrip = e => { const r = e.getBoundingClientRect(); return r.x >= strip.x - 1 && r.right <= strip.right + 1; };
    const out = [];
    for (const [key, find, opts] of ROWS) {
      const el = find().find(e => e && visible(e) && onStrip(e));
      if (!el) {
        continue;
      }
      out.push({ key, el, edge: !!opts?.edge, x: opts?.edge ? el.getBoundingClientRect().x : centerX(el) });
      const anchor = opts?.yAgainst?.(el);
      if (anchor) {
        out.push({ key: `${key}-y`, el, anchor, y: centerY(el) - topY(anchor) });
      }
    }
    return out;
  }

  const shiftKeys = ROWS.flatMap(([key, , opts]) => (opts?.yAgainst ? [key, `${key}-y`] : [key]));
  // The cache holds scroll-independent values; rows inside the tab list (everything but the
  // essentials, horizontally) also make up for its sideways scroll at the time of this hover.
  const scrolledRow = key => !key.startsWith("--eoh-essential") && key !== "--eoh-foot-shift" && !key.endsWith("-y");
  // A folder closed on every expand so far has no measured shift yet; opening it while expanded
  // would draw its tabs unshifted. Folder tabs aren't indented here, so loose tabs' shift fits.
  const fallback = { "--eoh-folder-tab-shift": "--eoh-icon-shift" };
  const appliedShift = key => shiftCache[key] ?? shiftCache[fallback[key]] ?? 0;
  const shiftVars = scrollLeft => Object.fromEntries(shiftKeys.map(key =>
    [key, `${appliedShift(key) - (scrolledRow(key) ? Math.round(scrollLeft) : 0)}px`]));

  let scrollState = null; // { scroller, left } of the active tab list, from the last expand

  // The tab list's height can change when the overlay opens or closes; keep the tabs where they
  // are (observer callbacks run after layout but before paint, so nothing visibly jumps):
  // - Taller while expanded (Zen sizes the list a few px differently when expanded): a list
  //   scrolled to its end would be pulled down by that much, because its overscroll is trimmed
  //   (trimOverscroll). Give the scroll box a bottom margin of that much for the hover, so it
  //   keeps its collapsed size, and put the scroll position back: nothing moves, and the "+"
  //   pinned to the list's edge (chrome.css) stays put with no gap under it.
  // - Shorter while expanded (Zen shows the media controls only there): scroll by the
  //   difference so the bottom tabs stay in view instead of sliding under the pinned "+",
  //   like Firefox's list, which stays anchored to its bottom.
  // finishCollapse() undoes both, so the collapsed view is unchanged.
  const lastHeight = new WeakMap();
  const anchorObserver = new ResizeObserver(guard(entries => {
    scheduleNewTabBackground();
    for (const { target } of entries) {
      const height = target.clientHeight;
      const before = lastHeight.get(target);
      lastHeight.set(target, height);
      if (before === undefined || height === before || !target.isConnected) {
        continue;
      }
      if (height > before) {
        // Only growth from the overlay opening, and only for a list that was overflowing then
        // (the only case where it would jump): tabs added while expanded must make it grow.
        // Only when the browser actually pulled the scroll position back (the list was at its
        // end): otherwise the extra height just shows more tabs and nothing moves.
        if (state === "expanded" && scrollState?.scroller === target && scrollState.overflowing &&
            performance.now() - scrollState.openedAt < 500 && target.scrollTop < scrollState.top - 0.5 &&
            target.getRootNode().host?.hasAttribute("eoh-no-overscroll")) {
          scrollState.room += height - before;
          target.style.setProperty("margin-block-end", `${scrollState.room}px`, "important");
          // Scrolling reads layout, so the margin is in place and the old position fits again.
          target.scrollTo({ top: scrollState.top, behavior: "instant" });
          lastHeight.set(target, target.clientHeight); // our own change: don't react to it
        }
        continue;
      }
      if (state === "expanded" && scrollState?.scroller === target) {
        const top = target.scrollTop;
        target.scrollBy({ top: before - height, behavior: "instant" });
        scrollState.shifted += target.scrollTop - top;
      } else if (gBrowser.selectedTab.closest("arrowscrollbox")?.scrollbox === target) {
        // Collapsing shortened it: keep the current tab in view (a no-op unless a tab opened or
        // moved while expanded, so a plain hover still leaves the collapsed view unchanged).
        gBrowser.selectedTab.scrollIntoView({ block: "nearest", behavior: "instant" });
      }
    }
  }));

  // Scroll box of the active space's tab list.
  function tabListScroller() {
    const tab = gBrowser.visibleTabs.find(t => !t.hasAttribute("zen-essential") && visible(t));
    return tab?.closest("arrowscrollbox")?.scrollbox || null;
  }

  // Write custom properties on :root only when their value changes: any change there restyles
  // the whole browser window. They are left in place after collapsing (the CSS that reads
  // them is gated on [zen-eoh-expanded]), so a repeat hover usually writes nothing.
  const currentVars = {};
  function setVars(vars) {
    for (const [k, v] of Object.entries(vars)) {
      if (currentVars[k] !== v) {
        v ? root.style.setProperty(k, v) : root.style.removeProperty(k);
        currentVars[k] = v;
      }
    }
  }

  const keepIconsInPlace = () => !Services.prefs.getBoolPref(PREF + "zen-layout", false);

  function finishCollapse() {
    clearTimer();
    // Read before collapsing: the list grows back (e.g. the media bar hides) and a list at its
    // end gets its scroll clamped, so undoing `shifted` from there would overshoot.
    const top = scrollState?.scroller.isConnected ? scrollState.scroller.scrollTop : 0;
    // Zen owns the attributes if the user pinned the sidebar open, or while it is creating a
    // space / customizing (it restores the right state itself when those end).
    if (!Services.prefs.getBoolPref("zen.view.sidebar-expanded", false) &&
        !root.hasAttribute("zen-creating-workspace") &&
        !root.hasAttribute("customizing")) {
      setZenExpanded(false);
    }
    root.removeAttribute("zen-eoh-expanded");
    root.removeAttribute("zen-eoh-closing");
    state = "collapsed";
    // Put the tab list's sideways scroll back where Zen had it (widening reset it to 0), so
    // the collapsed sidebar looks exactly as it did before hovering.
    if (scrollState?.scroller.isConnected) {
      scrollState.scroller.style.removeProperty("scrollbar-width");
      if (scrollState.room) {
        scrollState.scroller.style.removeProperty("margin-block-end");
      }
      if (scrollState.left || scrollState.shifted) {
        scrollState.scroller.scrollTo({ left: scrollState.left, top: top - scrollState.shifted, behavior: "instant" });
      }
    }
    scrollState = null;
    scheduleNewTabBackground(); // back to copying the window background
  }

  function collapse() {
    clearTimer();
    if (state !== "expanded") {
      return;
    }
    if (held()) {
      return; // re-evaluated when the hold ends
    }
    if (!animate()) {
      finishCollapse();
      return;
    }
    state = "closing";
    root.setAttribute("zen-eoh-closing", "true");
    timer = setTimeout(guard(finishCollapse), closeAnimationMs());
  }

  // The collapsed strip reaches the top of the window, under the top toolbar, but the overlay
  // starts below the toolbar (so it never covers it). A pointer in that band would be "on the
  // sidebar" while collapsed and "off it" once expanded, so it flipped open/closed endlessly.
  // Only open when the pointer is at or below where the overlay starts.
  let pointerY = Infinity;
  let openTop = 0;
  const pointerCanOpen = () => pointerY >= openTop;

  function scheduleOpen(e) {
    if (suppressUntilLeave) {
      return;
    }
    if (e) {
      pointerY = e.clientY;
      if (state === "collapsed") {
        // Where the overlay's top edge will be (chrome.css: margin-top of the toolbar height).
        const top = parseFloat(getComputedStyle(toolbox).getPropertyValue("--zen-toolbar-height"));
        openTop = Math.max(toolbox.getBoundingClientRect().top, Number.isFinite(top) ? top : 0);
      }
    }
    clearTimer();
    if (state === "closing") {
      expand();
      return;
    }
    if (state === "collapsed" && pointerCanOpen()) {
      timer = setTimeout(guard(() => hovered() && pointerCanOpen() && expand()), intPref("open-delay", 200));
    }
  }

  // While collapsed, follow the pointer so moving down out of the top band still opens it.
  // (Only fires while the pointer is over the sidebar; does nothing once the overlay is open.)
  function onPointerMove(e) {
    if (state !== "collapsed") {
      return;
    }
    pointerY = e.clientY;
    if (!timer && pointerCanOpen()) {
      scheduleOpen();
    }
  }

  function scheduleClose() {
    if (state === "collapsed") {
      clearTimer(); // cancel a pending open
      return;
    }
    if (state !== "expanded" || held()) {
      return;
    }
    clearTimer();
    timer = setTimeout(guard(() => !hovered() && collapse()), intPref("close-delay", 200));
  }

  // Called whenever something that was holding the overlay open goes away.
  function reevaluate() {
    if (state === "expanded" && !hovered()) {
      scheduleClose();
    }
  }

  function isFromToolbox(popup) {
    const node = popup.triggerNode || popup.anchorNode;
    return !!node && toolbox.contains(node);
  }

  // Zen bug: opening the space-icon picker (clicking the space's letter, which the overlay
  // keeps visible) clears the letter, and closing the picker without choosing an icon never
  // puts it back, leaving an empty space row. Ask Zen to redraw any row left like that.
  function repairSpaceIndicators() {
    for (const icon of document.querySelectorAll(".zen-current-workspace-indicator-icon")) {
      if (icon.hasAttribute("no-icon") || icon.childNodes.length || icon.textContent) {
        continue;
      }
      const indicator = icon.closest(".zen-current-workspace-indicator");
      const id = icon.closest("zen-workspace")?.id;
      const space = id && window.gZenWorkspaces?.getWorkspaceFromId?.(id);
      if (indicator && space) {
        try {
          gZenWorkspaces.updateWorkspaceIndicator(space, indicator);
        } catch (e) {
          console.warn("[expand-on-hover] could not redraw space row", e);
        }
      }
    }
  }

  // Zen's renamer (folder names, tab titles, the space name) refuses to start unless the
  // "sidebar expanded" *pref* is on, which it isn't while the overlay only looks expanded.
  // While the overlay is open, let that one check pass for renames started from a menu, for
  // the duration of the call. (Not by flipping the pref: that would make Zen really expand
  // and re-lay-out the window.)
  function allowRenamingInOverlay() {
    const renamer = window.gZenTabRenamer;
    const vtm = window.gZenVerticalTabsManager;
    if (!renamer || !vtm || typeof renamer.start !== "function" || renamer.start.__eohWrapped) {
      return;
    }
    const original = renamer.start;
    const wrapped = function (event) {
      // Only renames started from a menu (e.g. "Rename" on a folder); double-clicking a title
      // in the overlay keeps Zen's collapsed-sidebar behaviour (no rename).
      if (state === "collapsed" || event?.type === "dblclick" || !("_prefsSidebarExpanded" in vtm)) {
        return original.call(this, event); // (Zen renamed the check: plain behaviour)
      }
      const own = Object.getOwnPropertyDescriptor(vtm, "_prefsSidebarExpanded");
      try {
        Object.defineProperty(vtm, "_prefsSidebarExpanded", { value: true, configurable: true, writable: true });
      } catch {
        return original.call(this, event);
      }
      try {
        return original.call(this, event);
      } finally {
        if (own) {
          Object.defineProperty(vtm, "_prefsSidebarExpanded", own);
        } else {
          delete vtm._prefsSidebarExpanded;
        }
      }
    };
    wrapped.__eohWrapped = true;
    renamer.start = wrapped;
  }

  // Zen lets an overflowing tab list scroll ~3 tabs past its end into empty space (padding on
  // the list's scroll box, zen-workspaces.css). Firefox's doesn't, and with the New Tab "+"
  // pinned to the list's edge (chrome.css) it only shows as a blank gap. The scroll box is in
  // a shadow tree a user sheet can't style, so trim it inline (the same way as the scrollbar
  // in expand()), and mark the list [eoh-no-overscroll] so chrome.css pins the "+" to the
  // real edge. (A negative margin on the tab section instead would skew Zen's overflow check
  // and leave the list stuck half-scrolled.)
  // Zen writes the overlay card's colour/gradient inline on #zen-toolbar-background only (it
  // differs from the window's), so the pinned New Tab row can't inherit it: copy it to :root for
  // chrome.css. Re-read on every expand and whenever Zen rewrites it (switching spaces).
  function syncCardBackground() {
    const card = document.getElementById("zen-toolbar-background");
    const bg = card && getComputedStyle(card).getPropertyValue("--zen-main-browser-background-toolbar").trim();
    setVars({ "--eoh-card-bg": bg || null });
  }

  // The pinned New Tab row (chrome.css) is painted with a copy of what's behind it: the window
  // background or, in the hover overlay without theme images, the card's. The copy has to line
  // up with the real thing, and background-attachment: fixed can't do that inside the tab list
  // (Zen transforms each space's container), so place it explicitly: its offset from the row
  // and its size, inline on the row (a one-element restyle, cheap enough to redo while
  // scrolling). Redone whenever the row can move: scrolling, the list resizing, the overlay
  // opening or closing, another tab or space.
  let newTabBackgroundFrame = 0;
  function scheduleNewTabBackground() {
    if (!newTabBackgroundFrame) {
      newTabBackgroundFrame = requestAnimationFrame(guard(() => {
        newTabBackgroundFrame = 0;
        placeNewTabBackground();
      }));
    }
  }
  function placeNewTabBackground() {
    const row = gZenWorkspaces.activeWorkspaceElement?.querySelector(
      ".zen-workspace-normal-tabs-section > #tabbrowser-arrowscrollbox-periphery");
    if (!row) {
      return;
    }
    const useCard = state === "expanded" && !root.getAttribute("zen-ff-theme-has")?.split(" ").includes("images");
    const source = document.getElementById(useCard ? "zen-toolbar-background" : "zen-browser-background");
    const src = source?.getBoundingClientRect();
    if (!src?.width) {
      return;
    }
    const at = row.getBoundingClientRect();
    row.style.setProperty("background-position", `${Math.round(src.x - at.x)}px ${Math.round(src.y - at.y)}px`);
    row.style.setProperty("background-size", `${Math.round(src.width)}px ${Math.round(src.height)}px`);
  }

  // Long-press (or right-click) the tab list's "+ New Tab" to get Zen's "create" menu (new
  // space, folder, empty split, tab), the menu of the bottom bar's separate "+" button; a plain
  // click still opens a tab. 500ms, like Firefox's back/forward long-press. While the button is
  // held the open menu takes the release, so it doesn't also open a tab.
  function addNewTabCreateMenu() {
    const popup = document.getElementById("zenCreateNewPopup");
    if (!popup) {
      return;
    }
    const newTabButton = e => e.target.closest?.("#tabs-newtab-button");
    let timer = 0;
    const cancel = () => window.clearTimeout(timer);
    toolbox.addEventListener("mousedown", guard(e => {
      const button = newTabButton(e);
      cancel();
      if (button && e.button === 0) {
        timer = window.setTimeout(guard(() => popup.openPopup(button, "after_start")), 500);
      }
    }), true);
    for (const type of ["mouseup", "mouseleave", "dragstart"]) {
      toolbox.addEventListener(type, cancel, true);
    }
    toolbox.addEventListener("contextmenu", guard(e => {
      const button = newTabButton(e);
      if (button) {
        e.preventDefault();
        e.stopPropagation();
        popup.openPopupAtScreen(e.screenX, e.screenY, true, e);
      }
    }), true);
  }

  // Keep the current tab clear of the pinned New Tab row. Zen only scrolls a newly selected tab
  // into view if its list is already overflowing at that moment (tabs.mjs #ensureTabIsVisible),
  // so the tab that *makes* the list overflow (Ctrl+T at the edge) stayed where it was: behind
  // the "+" pinned at the list's edge. Checked once after a tab is opened or selected (once
  // Zen's smooth scroll has had time to finish); never on the user's own scrolling or on the
  // list resizing (opening the overlay fires Zen's overflow events too), so nothing else moves.
  let revealTimer = 0;
  function scheduleRevealSelectedTab(delay) {
    window.clearTimeout(revealTimer);
    revealTimer = window.setTimeout(guard(revealSelectedTab), delay);
  }
  function revealSelectedTab() {
    const tab = gBrowser.selectedTab;
    const list = tab?.closest(".workspace-arrowscrollbox");
    const row = list?.querySelector(":scope > .zen-workspace-normal-tabs-section > #tabbrowser-arrowscrollbox-periphery");
    if (!row || tab.pinned || gBrowser.tabContainer.hasAttribute("movingtab") ||
        getComputedStyle(row).position !== "sticky") {
      return;
    }
    const t = tab.getBoundingClientRect(), r = row.getBoundingClientRect(), port = list.scrollbox.getBoundingClientRect();
    const underRow = t.bottom > r.top + 1 && t.top < r.bottom - 1;
    const outside = t.top < port.top - 1 || t.bottom > port.bottom + 1;
    if (t.height && (underRow || outside)) {
      // Honours the tabs' scroll margin (chrome.css), which keeps them clear of the row.
      tab.scrollIntoView({ block: "nearest", behavior: "smooth" });
    }
  }

  // A newly opened tab (Ctrl+T, "+") appears behind the pinned New Tab row and only comes out
  // once Zen's smooth scroll catches up (~0.5s). Keep it in view frame by frame while Zen's
  // opening animation grows it, so it never shows up hidden.
  let justOpened = null;
  function followNewTab(tab) {
    const until = performance.now() + 600;
    const step = () => {
      if (gBrowser.selectedTab !== tab || !tab.isConnected || performance.now() > until) {
        return;
      }
      const list = tab.closest(".workspace-arrowscrollbox");
      const row = list?.querySelector(":scope > .zen-workspace-normal-tabs-section > #tabbrowser-arrowscrollbox-periphery");
      if (row && getComputedStyle(row).position === "sticky") {
        const t = tab.getBoundingClientRect(), r = row.getBoundingClientRect();
        if (t.height && t.bottom > r.top + 1 && t.top < r.bottom - 1) {
          tab.scrollIntoView({ block: "nearest", behavior: "instant" });
        }
      }
      requestAnimationFrame(guard(step));
    };
    requestAnimationFrame(guard(step));
  }

  function trimOverscroll() {
    for (const list of document.querySelectorAll(".workspace-arrowscrollbox:not([eoh-no-overscroll])")) {
      const box = list.scrollbox;
      if (box) {
        box.style.setProperty("padding-block-end", "0px", "important");
        list.setAttribute("eoh-no-overscroll", "true");
        box.addEventListener("scroll", guard(scheduleNewTabBackground), { passive: true });
        anchorObserver.observe(box);
      }
    }
    scheduleNewTabBackground();
  }

  function init() {
    toolbox = document.getElementById("navigator-toolbox");
    if (!toolbox) {
      return;
    }

    hookLibrary();
    toolbox.addEventListener("mouseenter", guard(scheduleOpen));
    toolbox.addEventListener("mousemove", guard(onPointerMove), { passive: true });
    toolbox.addEventListener("mouseleave", guard(() => {
      suppressUntilLeave = false;
      scheduleClose();
    }));

    // Keep open while a context menu / panel opened from the sidebar is showing.
    window.addEventListener("popupshown", guard(e => {
      if (state !== "collapsed" && e.target.localName !== "tooltip" && isFromToolbox(e.target)) {
        openPopups.add(e.target);
      }
    }), true);
    window.addEventListener("popuphidden", guard(e => {
      if (openPopups.delete(e.target)) {
        reevaluate();
      }
      repairSpaceIndicators();
    }), true);

    // Never change the sidebar layout in the middle of a drag (tab reordering relies on it).
    toolbox.addEventListener("dragstart", () => { dragging = true; }, true);
    // A dragstart that puts no data on the drag (pressing and nudging the media player) never
    // starts a drag, so no dragend follows, only a mouseup: end the hold on either.
    for (const type of ["dragend", "mouseup"]) {
      window.addEventListener(type, guard(() => {
        if (dragging) {
          dragging = false;
          reevaluate();
        }
      }), true);
    }

    // Renaming a tab, creating a space, etc. hold the overlay open; re-check once they end.
    const mo = new MutationObserver(guard(reevaluate));
    mo.observe(root, { attributes: true, attributeFilter: HOLD_ATTRS });
    mo.observe(gBrowser.tabContainer, { attributes: true, attributeFilter: ["movingtab"] });

    // Layout changed under us (sidebar pinned open, compact mode, customize, fullscreen, mod
    // disabled...): drop our state, and don't re-open until the pointer leaves and comes back.
    repairSpaceIndicators(); // in case a row was already left empty before the mod loaded
    allowRenamingInOverlay();
    const card = document.getElementById("zen-toolbar-background");
    if (card) {
      new MutationObserver(guard(syncCardBackground)).observe(card, { attributes: true, attributeFilter: ["style"] });
    }
    addNewTabCreateMenu();
    // The New Tab row moves when tabs come and go or another space shows.
    for (const type of ["TabSelect", "TabOpen", "TabClose", "TabMove"]) {
      gBrowser.tabContainer.addEventListener(type, guard(scheduleNewTabBackground));
    }
    gBrowser.tabContainer.addEventListener("TabOpen", guard(e => { justOpened = e.target; }));
    gBrowser.tabContainer.addEventListener("TabSelect", guard(e => {
      if (e.target === justOpened) {
        justOpened = null;
        followNewTab(e.target);
      }
    }));
    // 700ms: after Zen's open animation and smooth scroll have settled.
    for (const type of ["TabSelect", "TabOpen"]) {
      gBrowser.tabContainer.addEventListener(type, guard(() => scheduleRevealSelectedTab(700)));
    }
    // Every space has its own tab list; new spaces are added to this container.
    trimOverscroll();
    const spaces = document.getElementById("tabbrowser-arrowscrollbox");
    if (spaces) {
      new MutationObserver(guard(() => requestAnimationFrame(guard(trimOverscroll))))
        .observe(spaces, { childList: true });
    }

    // [zen-eoh-disabled] tells chrome.css the mod is switched off, so it leaves the collapsed
    // strip to Zen. (Marking "off" rather than "on" keeps the CSS working even when the
    // stylesheet updated but this script hasn't reloaded yet, e.g. before a restart.)
    root.removeAttribute("zen-eoh-enabled"); // set by versions 1.7.2-1.7.6
    const syncEnabled = () => root.toggleAttribute("zen-eoh-disabled", !!brokenReason || !Services.prefs.getBoolPref(PREF + "enabled", true));
    syncEnabled();
    const prefObserver = {
      observe: guard(() => {
        syncEnabled();
        if (state !== "collapsed") {
          finishCollapse();
          suppressUntilLeave = hovered();
        }
      }),
    };
    const watched = [
      "zen.view.sidebar-expanded",
      "zen.tabs.vertical",
      "zen.tabs.vertical.right-side",
      PREF + "enabled",
    ];
    for (const p of watched) {
      Services.prefs.addObserver(p, prefObserver);
    }
    new MutationObserver(prefObserver.observe).observe(root, {
      attributes: true,
      attributeFilter: RESET_ATTRS,
    });

    window.addEventListener("unload", () => {
      clearTimer();
      for (const p of watched) {
        Services.prefs.removeObserver(p, prefObserver);
      }
    }, { once: true });
  }

  const start = () => {
    try {
      init();
    } catch (e) {
      standDown("couldn't start (a Zen update may have changed the sidebar)", e);
    }
  };
  if (window.gBrowserInit?.delayedStartupFinished) {
    start();
  } else {
    const obs = (subject) => {
      if (subject === window) {
        Services.obs.removeObserver(obs, "browser-delayed-startup-finished");
        start();
      }
    };
    Services.obs.addObserver(obs, "browser-delayed-startup-finished");
  }
})();
