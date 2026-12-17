// ==UserScript==
// @name           Zen Expand on Hover
// @description    Expands Zen's collapsed vertical sidebar as an overlay while you hover it.
// @include        main
// ==/UserScript==

// On hover, the script sets the attributes Zen uses for its expanded sidebar.
// Zen then draws spaces, essentials, pinned tabs and folders with its own expanded styles.
// chrome.css shows this expanded sidebar as an overlay, so the web page does not resize.
(() => {
	if (
		window.__zenExpandOnHover ||
		location.href !== "chrome://browser/content/browser.xhtml"
	) {
		return;
	}
	window.__zenExpandOnHover = true;

	const PREF = "mod.expand-on-hover.";
	// Close animation length (--eoh-close-duration in chrome.css): the "animation-duration"
	// pref, or 160ms. Adds 10ms so the animation ends before the overlay collapses.
	const closeAnimationMs = () => {
		const ms = parseInt(
			Services.prefs.getStringPref(`${PREF}animation-duration`, "default"),
			10,
		);
		return (Number.isFinite(ms) ? ms : 160) + 10;
	};
	// Root attributes that Zen sets during a rename or space creation. They keep the overlay open.
	const HOLD_ATTRS = ["zen-renaming-tab", "zen-creating-workspace"];
	// Root attributes that change the sidebar layout. A change collapses the overlay.
	const RESET_ATTRS = ["zen-compact-mode", "customizing", "inDOMFullscreen"];

	const root = document.documentElement;
	let toolbox;
	let state = "collapsed"; // collapsed | expanded | closing
	let timer = 0;
	let dragging = false;
	let suppressUntilLeave = false; // true: do not open until the pointer leaves the sidebar
	const openPopups = new Set();

	// Fail-safe. An error in a handler collapses the sidebar to Zen's collapsed state.
	// Three errors, or a failed checkLayout, switch the mod off until Zen restarts.
	// [zen-eoh-disabled] then gives the sidebar back to Zen.
	let brokenReason = null;
	let errors = 0;
	function standDown(reason, error) {
		brokenReason = reason;
		console.error(
			`[expand-on-hover] ${reason}; switched off until Zen restarts. Please report it.`,
			error ?? "",
		);
		try {
			finishCollapse();
		} catch {}
		root.setAttribute("zen-eoh-disabled", "true");
		notifyStoodDown();
	}
	// Shows a Zen toast that tells the user the mod is off.
	// Zen toasts take Fluent ids, so the script replaces the label text with plain text.
	function notifyStoodDown() {
		try {
			const id = "zen-eoh-switched-off";
			window.gZenUIManager.showToast(id, {
				descriptionId: `${id}-why`,
				timeout: 30000,
			});
			const toast = [
				...document.getElementById("zen-toast-container").children,
			].find((t) => t._messageId === id);
			const [title, why] = toast.querySelectorAll("label");
			for (const [el, text] of [
				[title, "Expand on Hover turned off"],
				[
					why,
					"The sidebar didn't behave as expected. Restart Zen to try again.",
				],
			]) {
				el.removeAttribute("data-l10n-id");
				el.removeAttribute("data-l10n-args");
				el.textContent = text;
			}
		} catch {} // the console message still gives the reason
	}
	const guard = (fn) =>
		function (...args) {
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
					standDown(
						"repeated errors (a Zen update may have changed the sidebar)",
						e,
					);
				}
				return undefined;
			}
		};

	const intPref = (name, fallback) => {
		const v = parseInt(Services.prefs.getStringPref(PREF + name, ""), 10);
		return Number.isFinite(v) && v >= 0 ? v : fallback;
	};
	const animate = () =>
		!Services.prefs.getBoolPref(`${PREF}disable-animation`, false) &&
		!window.matchMedia("(prefers-reduced-motion: reduce)").matches;

	function eligible() {
		return (
			!brokenReason &&
			Services.prefs.getBoolPref(`${PREF}enabled`, true) &&
			Services.prefs.getBoolPref("zen.tabs.vertical", true) &&
			!Services.prefs.getBoolPref("zen.view.sidebar-expanded", false) &&
			!window.gZenCompactModeManager?.preference &&
			!root.hasAttribute("customizing") &&
			root.getAttribute("inDOMFullscreen") !== "true" &&
			!root.hasAttribute("zen-creating-workspace") &&
			!customElements.get("zen-library")?.isLibrarySlightlyOpen
		);
	}

	// Zen's Library measures the sidebar width when it opens, and uses it to place the page.
	// Collapse the overlay at once when the Library starts to open.
	// The Library then measures the collapsed width.
	function hookLibrary() {
		const collapseNow = () => {
			if (state !== "collapsed") {
				finishCollapse();
			}
		};
		// Fallback if Zen renames the wrapped methods: collapse when the Library gets [open].
		// This is later, but the overlay never stays on top of the Library.
		const library = document.querySelector("zen-library");
		if (library) {
			new MutationObserver(guard(collapseNow)).observe(library, {
				attributes: true,
				attributeFilter: ["open"],
			});
		}
		customElements.whenDefined("zen-library").then((Lib) => {
			collapseNow(); // the first open defines the element just before it animates
			mirrorLibraryProgress(Lib);
			for (const name of ["animateProgress", "startSwipe"]) {
				const original = Lib[name];
				if (typeof original !== "function" || original.__eohWrapped) {
					continue;
				}
				const safeCollapse = guard(collapseNow); // an error here must not stop Zen's call
				const wrapped = function (...args) {
					if (name === "startSwipe" || args[0] > 0) {
						safeCollapse();
					}
					return original.apply(this, args);
				};
				wrapped.__eohWrapped = true;
				Lib[name] = wrapped;
			}
		});
	}

	// For the "Library opens from the right" option: copy the Library's openProgress (0..1)
	// to --eoh-library-progress. chrome.css uses it to slide the Library in from the right.
	// If Zen changes this setter, the option does nothing.
	function mirrorLibraryProgress(Lib) {
		const desc = Object.getOwnPropertyDescriptor(Lib.prototype, "openProgress");
		if (!desc?.set || !desc.get || desc.set.__eohWrapped) {
			return;
		}
		const copy = guard((el, value) => {
			const v = Number(value);
			if (Number.isFinite(v)) {
				el.style.setProperty(
					"--eoh-library-progress",
					String(Math.min(1, Math.max(0, v))),
				);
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

	// Returns true while something keeps the overlay open, also with the pointer outside it.
	function held() {
		// Remove popups that closed without a popuphidden event, e.g. removed from the DOM.
		for (const p of openPopups) {
			if (!p.isConnected || (p.state !== "open" && p.state !== "showing")) {
				openPopups.delete(p);
			}
		}
		return (
			openPopups.size > 0 ||
			dragging ||
			gBrowser.tabContainer.hasAttribute("movingtab") ||
			HOLD_ATTRS.some((a) => root.hasAttribute(a))
		);
	}

	function clearTimer() {
		clearTimeout(timer);
		timer = 0;
	}

	function setZenExpanded(on) {
		for (const el of [root, toolbox]) {
			on
				? el.setAttribute("zen-sidebar-expanded", "true")
				: el.removeAttribute("zen-sidebar-expanded");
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
		// Do nothing if the mod cannot run now, or if Zen already expanded the sidebar.
		if (!eligible() || root.hasAttribute("zen-sidebar-expanded")) {
			return;
		}
		// Read all sizes before the attributes change, so the reads do not force a layout.
		// Then make all writes together.
		const collapsedWidth = toolbox.getBoundingClientRect().width;
		const minWidth =
			parseFloat(toolbox.style.getPropertyValue("--zen-toolbox-min-width")) ||
			0;
		const maxWidth = parseFloat(toolbox.style.maxWidth) || Infinity;
		const savedWidth = parseFloat(toolbox.style.width) || 250;
		// Overlay width: the "width" pref (260px by default). A non-number uses Zen's saved width.
		const widthPref = parseInt(
			Services.prefs.getStringPref(`${PREF}width`, "260"),
			10,
		);
		const targetWidth = Number.isFinite(widthPref)
			? widthPref
			: Math.min(savedWidth, maxWidth);
		const expandedWidth = Math.max(minWidth, targetWidth, collapsedWidth);
		const rootStyle = getComputedStyle(root);
		const padding =
			rootStyle.getPropertyValue("--zen-toolbox-padding").trim() || "6px";
		// Collapsed sizes. chrome.css keeps them in the overlay, so the icons do not move.
		const indicatorHeight = rootStyle
			.getPropertyValue("--zen-workspace-indicator-height")
			.trim();
		const essentials = [
			...document.querySelectorAll(".zen-essentials-container"),
		].find((e) => e.checkVisibility());
		const essentialsRect = essentials?.getBoundingClientRect();
		const essentialsMinHeight =
			essentials &&
			getComputedStyle(essentials).getPropertyValue("--tab-min-height").trim();
		const contentBefore = webArea()?.getBoundingClientRect();
		// Height of the bottom buttons. chrome.css keeps this collapsed height in the overlay,
		// so the tab list, the New Tab button and the bottom buttons do not move.
		const foot = document.getElementById("zen-sidebar-foot-buttons");
		const footHeight = foot?.getBoundingClientRect().height;
		// chrome.css puts the media player beside the last bottom button.
		// It needs the distance from the bottom of the tab list to the bottom of that button.
		const footButtons = foot
			? [...foot.children].filter(
					(b) => b.localName === "toolbarbutton" && visible(b),
				)
			: [];
		const lastFootButton = footButtons.at(-1);
		const tabsBox = document.getElementById("TabsToolbar-customization-target");
		const mediaDrop =
			lastFootButton &&
			tabsBox &&
			lastFootButton.getBoundingClientRect().bottom -
				tabsBox.getBoundingClientRect().bottom;

		// Zen moves the icons of each row kind by a different amount when expanded.
		// chrome.css moves each kind back, so the icons stay in place. Left sidebar only.
		const pinX =
			keepIconsInPlace() && root.getAttribute("zen-right-side") !== "true";
		// The collapsed tab list can be scrolled sideways by a few px. The overlay resets this.
		// Keep the value: the icon shift uses it, and finishCollapse() restores it.
		const scroller = tabListScroller();
		const scrollLeft = scroller?.scrollLeft || 0;
		scrollState = scroller
			? {
					scroller,
					left: scrollLeft,
					top: scroller.scrollTop,
					shifted: 0,
					room: 0,
					overflowing: scroller.getRootNode().host?.hasAttribute("overflowing"),
					openedAt: performance.now(),
				}
			: null;
		// Keep the height before the change, so anchorObserver can compare its first report.
		if (scroller && !lastHeight.has(scroller)) {
			lastHeight.set(scroller, scroller.clientHeight);
		}
		const before = pinX ? measureRows() : [];
		setVars({
			"--eoh-collapsed-width": `${collapsedWidth}px`,
			"--eoh-expanded-width": `${expandedWidth}px`,
			"--eoh-collapsed-padding": padding,
			"--eoh-indicator-height": indicatorHeight || null,
			// The space that the collapsed essentials box leaves free in the sidebar.
			"--eoh-essentials-gap": essentialsRect
				? `${Math.max(0, collapsedWidth - essentialsRect.width)}px`
				: null,
			"--eoh-essentials-min-height": essentialsMinHeight || null,
			"--eoh-foot-height": footHeight ? `${footHeight}px` : null,
			"--eoh-media-drop": mediaDrop ? `${Math.round(mediaDrop)}px` : null,
			// "0": the media player does not widen over the bottom buttons when there are two or more.
			"--eoh-media-widen": footButtons.length > 1 ? "0" : null,
			...(pinX ? shiftVars(scrollLeft) : {}),
		});
		root.setAttribute("zen-eoh-expanded", "true");
		setZenExpanded(true);
		state = "expanded";

		// Hide the scrollbar and remove the sideways scroll, so tab rows reach the overlay's edge.
		// finishCollapse() undoes both.
		if (scroller) {
			// !important: an inline style does not override a ::part() rule otherwise.
			scroller.style.setProperty("scrollbar-width", "none", "important");
			// Use the value read before the change: a read now forces a layout.
			// "instant", because this scroll box scrolls smoothly by default.
			if (scrollLeft) {
				scroller.scrollTo({ left: 0, behavior: "instant" });
			}
			anchorObserver.observe(scroller);
		}

		window.requestIdleCallback(
			guard(() => checkLayout(contentBefore, expandedWidth)),
			{ timeout: 500 },
		);

		syncCardBackground();
		scheduleNewTabBackground(); // the New Tab row now copies the overlay background
		if (!pinX) {
			return;
		}
		// Measures how far each row's icon moved, and stores the correction in shiftCache.
		// The cache prevents a forced layout of the tab list on each hover.
		const correct = () => {
			if (state !== "expanded") {
				return;
			}
			for (const { key, el, x, edge, anchor, y } of before) {
				if (!el.isConnected || !visible(el)) {
					continue;
				}
				const now = edge ? el.getBoundingClientRect().x : centerX(el);
				const delta = anchor
					? y - (centerY(el) - topY(anchor))
					: x - now + treeIndent(el);
				shiftCache[key] = Math.round(appliedShift(key) + delta);
			}
			setVars(shiftVars(scrollLeft));
		};
		// Correct at once for a row kind that has no cached value.
		// Always correct again when the browser is idle: Zen can move the layout again after the change.
		if (!before.every(({ key }) => key in shiftCache)) {
			correct();
		}
		window.requestIdleCallback(guard(correct), { timeout: 300 });
	}

	// The web page area. It must not move or resize when the overlay opens.
	const webArea = () => document.getElementById("tabbrowser-tabbox");

	// Runs when the browser is idle after the overlay opens. Checks that the overlay has its width
	// and the web page did not move or resize. If a check fails, the mod switches off.
	function checkLayout(contentBefore, expandedWidth) {
		if (state !== "expanded") {
			return;
		}
		const width = toolbox.getBoundingClientRect().width;
		const content = webArea()?.getBoundingClientRect();
		const moved =
			contentBefore &&
			content &&
			(Math.abs(content.x - contentBefore.x) > 1 ||
				Math.abs(content.width - contentBefore.width) > 1);
		if (moved) {
			standDown(
				`the web page moved when the sidebar expanded (x ${contentBefore.x} -> ${content.x}, width ${contentBefore.width} -> ${content.width})`,
			);
		} else if (Math.abs(width - expandedWidth) > 2) {
			standDown(
				`the sidebar didn't expand as expected (width ${width}, expected ${expandedWidth})`,
			);
		}
	}

	// Row kinds whose icons must not move. Each kind has its own CSS variable and reference elements.
	// The script measures the elements before and after the overlay opens.
	const tabIcons = (filter) => () =>
		gBrowser.visibleTabs
			.filter(
				(t) =>
					!t.hasAttribute("zen-essential") &&
					!t.hasAttribute("zen-empty-tab") &&
					filter(t),
			)
			.map(
				(t) =>
					t.querySelector(".tab-icon-image") ||
					t.querySelector(".tab-icon-stack"),
			);
	// zen-tab-tree indents child rows in the overlay (ztt-depth on the tab or on the split view).
	// If the reference element is in such a row, its indent must stay: the correction ignores it.
	const treeIndent = (el) => {
		const row = el.closest("[ztt-depth]");
		return row
			? Number(row.getAttribute("ztt-depth")) *
					(parseFloat(getComputedStyle(row).getPropertyValue("--ztt-indent")) || 0)
			: 0;
	};
	const inSplit = (t) => !!t.closest("tab-group[split-view-group]");
	const inFolder = (t) => !!t.closest("zen-folder") && !inSplit(t);
	const ROWS = [
		// The essentials box changes width, so align its left edge, not its center.
		[
			"--eoh-essentials-shift",
			() => [...document.querySelectorAll(".zen-essentials-container")],
			{ edge: true },
		],
		[
			"--eoh-essential-icon-shift",
			() =>
				gBrowser.visibleTabs
					.filter((t) => t.hasAttribute("zen-essential"))
					.map(
						(t) =>
							t.querySelector(".tab-icon-image") ||
							t.querySelector(".tab-icon-stack"),
					),
		],
		[
			"--eoh-icon-shift",
			tabIcons((t) => !t.pinned && !inFolder(t) && !inSplit(t)),
		],
		[
			"--eoh-pinned-shift",
			tabIcons((t) => t.pinned && !inFolder(t) && !inSplit(t)),
		],
		["--eoh-folder-tab-shift", tabIcons(inFolder)],
		["--eoh-split-shift", tabIcons(inSplit)],
		[
			"--eoh-folder-shift",
			() => [
				...toolbox.querySelectorAll(
					"zen-folder > .tab-group-label-container > .tab-group-folder-icon",
				),
			],
		],
		[
			"--eoh-indicator-shift",
			() => [
				...toolbox.querySelectorAll(".zen-current-workspace-indicator-icon"),
			],
		],
		// Bottom buttons: chrome.css aligns them to the left, which can move them by 1px.
		[
			"--eoh-foot-shift",
			() => [
				...toolbox.querySelectorAll(
					"#zen-sidebar-foot-buttons > toolbarbutton .toolbarbutton-icon",
				),
			],
		],
		// The New Tab button can also move vertically in its row.
		// Measure it against its row, so scrolling does not change the result.
		[
			"--eoh-newtab-shift",
			() => [
				...toolbox.querySelectorAll(
					"#tabs-newtab-button > .toolbarbutton-icon",
				),
			],
			{ yAgainst: (el) => el.closest("#tabbrowser-arrowscrollbox-periphery") },
		],
	];
	const shiftCache = {}; // CSS variable name -> shift in px

	const visible = (el) =>
		el.checkVisibility() && el.getBoundingClientRect().width > 0;
	// Use centers, not edges: some icon boxes change their padding when expanded.
	const centerX = (el) => {
		const r = el.getBoundingClientRect();
		return r.x + r.width / 2;
	};
	const centerY = (el) => {
		const r = el.getBoundingClientRect();
		return r.y + r.height / 2;
	};
	// Use the top edge of a row: chrome.css makes the New Tab row taller when the media player shows.
	const topY = (el) => el.getBoundingClientRect().y;

	// Returns the first visible reference element of each row kind, with its collapsed position.
	// The element must be in the collapsed sidebar: other spaces keep rows off-screen.
	function measureRows() {
		const strip = toolbox.getBoundingClientRect();
		const onStrip = (e) => {
			const r = e.getBoundingClientRect();
			return r.x >= strip.x - 1 && r.right <= strip.right + 1;
		};
		const out = [];
		for (const [key, find, opts] of ROWS) {
			const el = find().find((e) => e && visible(e) && onStrip(e));
			if (!el) {
				continue;
			}
			out.push({
				key,
				el,
				edge: !!opts?.edge,
				x: opts?.edge ? el.getBoundingClientRect().x : centerX(el),
			});
			const anchor = opts?.yAgainst?.(el);
			if (anchor) {
				out.push({
					key: `${key}-y`,
					el,
					anchor,
					y: centerY(el) - topY(anchor),
				});
			}
		}
		return out;
	}

	const shiftKeys = ROWS.flatMap(([key, , opts]) =>
		opts?.yAgainst ? [key, `${key}-y`] : [key],
	);
	// Rows in the tab list also subtract its sideways scroll. Essentials and bottom buttons do not.
	const scrolledRow = (key) =>
		!key.startsWith("--eoh-essential") &&
		key !== "--eoh-foot-shift" &&
		!key.endsWith("-y");
	// Folder tabs without a measured shift use the shift of normal tabs.
	const fallback = { "--eoh-folder-tab-shift": "--eoh-icon-shift" };
	const appliedShift = (key) =>
		shiftCache[key] ?? shiftCache[fallback[key]] ?? 0;
	const shiftVars = (scrollLeft) =>
		Object.fromEntries(
			shiftKeys.map((key) => [
				key,
				`${appliedShift(key) - (scrolledRow(key) ? Math.round(scrollLeft) : 0)}px`,
			]),
		);

	let scrollState = null; // scroll data of the active tab list, from the last expand

	// Keeps the tabs in place when the tab list height changes as the overlay opens or closes.
	// - Taller: add a bottom margin of the difference, and restore the scroll position.
	// - Shorter (the media player shows): scroll by the difference, so the bottom tabs stay in view.
	// finishCollapse() undoes both.
	const lastHeight = new WeakMap();
	const anchorObserver = new ResizeObserver(
		guard((entries) => {
			scheduleNewTabBackground();
			for (const { target } of entries) {
				const height = target.clientHeight;
				const before = lastHeight.get(target);
				lastHeight.set(target, height);
				if (before === undefined || height === before || !target.isConnected) {
					continue;
				}
				if (height > before) {
					// Only when the overlay just opened on an overflowing list scrolled to its end.
					// In other cases, the extra height shows more tabs and nothing moves.
					if (
						state === "expanded" &&
						scrollState?.scroller === target &&
						scrollState.overflowing &&
						performance.now() - scrollState.openedAt < 500 &&
						target.scrollTop < scrollState.top - 0.5 &&
						target.getRootNode().host?.hasAttribute("eoh-no-overscroll")
					) {
						scrollState.room += height - before;
						target.style.setProperty(
							"margin-block-end",
							`${scrollState.room}px`,
							"important",
						);
						target.scrollTo({ top: scrollState.top, behavior: "instant" });
						lastHeight.set(target, target.clientHeight); // ignore the mod's own change
					}
					continue;
				}
				if (state === "expanded" && scrollState?.scroller === target) {
					const top = target.scrollTop;
					target.scrollBy({ top: before - height, behavior: "instant" });
					scrollState.shifted += target.scrollTop - top;
				} else if (
					gBrowser.selectedTab.closest("arrowscrollbox")?.scrollbox === target
				) {
					// The collapse made the list shorter: keep the selected tab in view.
					gBrowser.selectedTab.scrollIntoView({
						block: "nearest",
						behavior: "instant",
					});
				}
			}
		}),
	);

	// Scroll box of the active space's tab list.
	function tabListScroller() {
		const tab = gBrowser.visibleTabs.find(
			(t) => !t.hasAttribute("zen-essential") && visible(t),
		);
		return tab?.closest("arrowscrollbox")?.scrollbox || null;
	}

	// Writes CSS variables on :root only when the value changes: a change restyles the whole window.
	// The variables stay after collapse, because chrome.css uses them only in [zen-eoh-expanded].
	const currentVars = {};
	function setVars(vars) {
		for (const [k, v] of Object.entries(vars)) {
			if (currentVars[k] !== v) {
				v ? root.style.setProperty(k, v) : root.style.removeProperty(k);
				currentVars[k] = v;
			}
		}
	}

	const keepIconsInPlace = () =>
		!Services.prefs.getBoolPref(`${PREF}zen-layout`, false);

	function finishCollapse() {
		clearTimer();
		// Read the scroll position before the collapse: the collapse can clamp it.
		const top = scrollState?.scroller.isConnected
			? scrollState.scroller.scrollTop
			: 0;
		// Do not remove Zen's attributes if the sidebar is pinned open, or during space creation
		// or customize. Zen sets the correct state itself.
		if (
			!Services.prefs.getBoolPref("zen.view.sidebar-expanded", false) &&
			!root.hasAttribute("zen-creating-workspace") &&
			!root.hasAttribute("customizing")
		) {
			setZenExpanded(false);
		}
		root.removeAttribute("zen-eoh-expanded");
		root.removeAttribute("zen-eoh-closing");
		state = "collapsed";
		// Restore the tab list styles and scroll position from before the hover.
		if (scrollState?.scroller.isConnected) {
			scrollState.scroller.style.removeProperty("scrollbar-width");
			if (scrollState.room) {
				scrollState.scroller.style.removeProperty("margin-block-end");
			}
			if (scrollState.left || scrollState.shifted) {
				scrollState.scroller.scrollTo({
					left: scrollState.left,
					top: top - scrollState.shifted,
					behavior: "instant",
				});
			}
		}
		scrollState = null;
		scheduleNewTabBackground(); // the New Tab row copies the window background again
	}

	function collapse() {
		clearTimer();
		if (state !== "expanded") {
			return;
		}
		if (held()) {
			return; // reevaluate() runs when the hold ends
		}
		if (!animate()) {
			finishCollapse();
			return;
		}
		state = "closing";
		root.setAttribute("zen-eoh-closing", "true");
		timer = setTimeout(guard(finishCollapse), closeAnimationMs());
	}

	// The overlay starts below the top toolbar, but the collapsed sidebar does not.
	// Open only when the pointer is at or below the overlay top.
	// Otherwise the overlay opens and closes in a loop.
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
				// The overlay top: chrome.css sets a margin-top of the toolbar height.
				const top = parseFloat(
					getComputedStyle(toolbox).getPropertyValue("--zen-toolbar-height"),
				);
				openTop = Math.max(
					toolbox.getBoundingClientRect().top,
					Number.isFinite(top) ? top : 0,
				);
			}
		}
		clearTimer();
		if (state === "closing") {
			expand();
			return;
		}
		if (state === "collapsed" && pointerCanOpen()) {
			timer = setTimeout(
				guard(() => hovered() && pointerCanOpen() && expand()),
				intPref("open-delay", 200),
			);
		}
	}

	// While collapsed, track the pointer.
	// The overlay then opens when the pointer moves down out of the top band.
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
		timer = setTimeout(
			guard(() => !hovered() && collapse()),
			intPref("close-delay", 200),
		);
	}

	// Runs when a hold ends. Closes the overlay if the pointer is not on it.
	function reevaluate() {
		if (state === "expanded" && !hovered()) {
			scheduleClose();
		}
	}

	function isFromToolbox(popup) {
		const node = popup.triggerNode || popup.anchorNode;
		return !!node && toolbox.contains(node);
	}

	// Zen bug: if the user closes the space icon picker without a choice, the space row stays empty.
	// Ask Zen to draw each empty space row again.
	function repairSpaceIndicators() {
		for (const icon of document.querySelectorAll(
			".zen-current-workspace-indicator-icon",
		)) {
			if (
				icon.hasAttribute("no-icon") ||
				icon.childNodes.length ||
				icon.textContent
			) {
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

	// Zen's renamer starts only when the sidebar-expanded pref is on. The overlay does not set it.
	// While the overlay is open, set _prefsSidebarExpanded to true for the duration of the call.
	// Do not change the pref: Zen would then really expand the sidebar.
	function allowRenamingInOverlay() {
		const renamer = window.gZenTabRenamer;
		const vtm = window.gZenVerticalTabsManager;
		if (
			!renamer ||
			!vtm ||
			typeof renamer.start !== "function" ||
			renamer.start.__eohWrapped
		) {
			return;
		}
		const original = renamer.start;
		const wrapped = function (event) {
			// Only for renames from a menu. A double-click in the overlay does not rename, as in Zen.
			if (
				state === "collapsed" ||
				event?.type === "dblclick" ||
				!("_prefsSidebarExpanded" in vtm)
			) {
				return original.call(this, event); // also if Zen renamed the property
			}
			const own = Object.getOwnPropertyDescriptor(vtm, "_prefsSidebarExpanded");
			try {
				Object.defineProperty(vtm, "_prefsSidebarExpanded", {
					value: true,
					configurable: true,
					writable: true,
				});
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

	// Copies the overlay background from #zen-toolbar-background to --eoh-card-bg on :root.
	// The New Tab row cannot inherit it. Runs on each expand and when Zen changes the background.
	function syncCardBackground() {
		const card = document.getElementById("zen-toolbar-background");
		const bg =
			card &&
			getComputedStyle(card)
				.getPropertyValue("--zen-main-browser-background-toolbar")
				.trim();
		setVars({ "--eoh-card-bg": bg || null });
	}

	// chrome.css paints the New Tab row with a copy of the background behind it.
	// This sets the position and size of that copy, so it aligns with the real background.
	// background-attachment: fixed does not work here, because Zen transforms each space.
	// Runs at most once per frame, each time the row can move.
	let newTabBackgroundFrame = 0;
	function scheduleNewTabBackground() {
		if (!newTabBackgroundFrame) {
			newTabBackgroundFrame = requestAnimationFrame(
				guard(() => {
					newTabBackgroundFrame = 0;
					placeNewTabBackground();
				}),
			);
		}
	}
	function placeNewTabBackground() {
		const row = gZenWorkspaces.activeWorkspaceElement?.querySelector(
			".zen-workspace-normal-tabs-section > #tabbrowser-arrowscrollbox-periphery",
		);
		if (!row) {
			return;
		}
		const useCard =
			state === "expanded" &&
			!root.getAttribute("zen-ff-theme-has")?.split(" ").includes("images");
		const source = document.getElementById(
			useCard ? "zen-toolbar-background" : "zen-browser-background",
		);
		const src = source?.getBoundingClientRect();
		if (!src?.width) {
			return;
		}
		const at = row.getBoundingClientRect();
		row.style.setProperty(
			"background-position",
			`${Math.round(src.x - at.x)}px ${Math.round(src.y - at.y)}px`,
		);
		row.style.setProperty(
			"background-size",
			`${Math.round(src.width)}px ${Math.round(src.height)}px`,
		);
	}

	// Zen bug (1.26b): Zen opens the "Add New Container" panel below the full-height sidebar.
	// There is no space below the window, so the panel opens 0px tall. Open it beside the sidebar.
	function fixContainerPanelPosition() {
		const panel = document.getElementById("containerCreation-panel");
		if (!panel) {
			return;
		}
		const open = panel.openPopup.bind(panel);
		panel.openPopup = (anchor, position, ...rest) =>
			open(
				anchor,
				anchor === toolbox
					? root.getAttribute("zen-right-side") === "true"
						? "start_before"
						: "end_before"
					: position,
				...rest,
			);
	}

	// Adaptive activation area for the submenus of a menu (Tanvir et al., "Improving cascading menu
	// selections with adaptive activation areas", IJHCS 2011).
	// Gecko opens a submenu after a delay and closes it when the pointer crosses another row on its way
	// to the submenu. Here, a submenu opens with no delay. While the pointer stays in the triangle from
	// its last point on the submenu row to the near edge of the submenu, the other rows do not get the hover,
	// so the submenu stays open. A click on a row in the triangle still runs that row.
	function addSubmenuSafeArea(popup) {
		let apex = null;
		const inArea = (e, sub) => {
			const r = sub.getBoundingClientRect();
			const edge = r.left >= apex.x ? r.left : r.right; // the submenu can open on either side
			const t = (e.clientX - apex.x) / (edge - apex.x);
			return (
				t > 0 &&
				t <= 1 &&
				e.clientY >= apex.y + t * (r.top - apex.y) &&
				e.clientY <= apex.y + t * (r.bottom - apex.y)
			);
		};
		const onMove = guard((e) => {
			const menu = e.target.closest?.("menu");
			if (menu?.parentElement === popup) {
				// On a submenu row or in its submenu.
				// A mouseout gives the point after the pointer left the row: do not use it.
				if (e.type !== "mouseout" && !menu.menupopup.contains(e.target)) {
					apex = { x: e.clientX, y: e.clientY };
					if (!menu.open && !menu.disabled) {
						menu.openMenu(true);
					}
				}
				return;
			}
			const open = [...popup.children].find(
				(m) => m.localName === "menu" && m.open,
			);
			if (open && apex && inArea(e, open.menupopup)) {
				e.preventDefault();
				e.stopPropagation();
			}
		});
		for (const type of ["mouseover", "mousemove", "mouseout"]) {
			popup.addEventListener(type, onMove, true);
		}
		popup.addEventListener("popuphidden", (e) => {
			if (e.target === popup) {
				apex = null;
			}
		});
	}

	// A long press (500ms) or right-click on the New Tab button opens Zen's "create" menu.
	// A click still opens a tab.
	// With containers on, Firefox also opens its own container menu on a long press, with the same 500ms delay.
	// The mod cancels that menu and shows the containers as a submenu of the "create" menu instead.
	function addNewTabCreateMenu() {
		const popup = document.getElementById("zenCreateNewPopup");
		if (!popup) {
			return;
		}
		const containers = document.createXULElement("menu");
		containers.id = "eoh-new-container-tab";
		// An icon and no access key, like Zen's other items, so the labels line up.
		containers.className = "menu-iconic";
		containers.setAttribute(
			"image",
			"chrome://browser/skin/zen-icons/container-tab.svg",
		);
		document.l10n.setAttributes(containers, "all-tabs-menu-new-user-context");
		const containerList = document.createXULElement("menupopup");
		containerList.addEventListener(
			"popupshowing",
			guard((e) =>
				createUserContextMenu(e, {
					showDefaultTab: true,
					containerSource: "new_tab_button",
				}),
			),
		);
		containers.append(containerList);
		// Above Zen's last item, "New Tab".
		popup.lastElementChild.before(containers);
		addSubmenuSafeArea(popup);
		popup.addEventListener(
			"popupshowing",
			guard((e) => {
				if (e.target === popup) {
					containers.hidden =
						!Services.prefs.getBoolPref("privacy.userContext.enabled") ||
						PrivateBrowsingUtils.isWindowPrivate(window);
				}
			}),
		);
		toolbox.addEventListener(
			"popupshowing",
			guard((e) => {
				if (
					e.target.classList.contains("new-tab-popup") &&
					e.target.parentElement?.id === "tabs-newtab-button" &&
					// This pref makes a plain click open the container menu: keep it.
					!Services.prefs.getBoolPref(
						"privacy.userContext.newTabContainerOnLeftClick.enabled",
						false,
					)
				) {
					e.preventDefault();
				}
			}),
			true,
		);
		const newTabButton = (e) => e.target.closest?.("#tabs-newtab-button");
		let timer = 0;
		const cancel = () => window.clearTimeout(timer);
		toolbox.addEventListener(
			"mousedown",
			guard((e) => {
				const button = newTabButton(e);
				cancel();
				if (button && e.button === 0) {
					timer = window.setTimeout(
						guard(() => popup.openPopup(button, "after_start")),
						500,
					);
				}
			}),
			true,
		);
		for (const type of ["mouseup", "mouseleave", "dragstart"]) {
			toolbox.addEventListener(type, cancel, true);
		}
		toolbox.addEventListener(
			"contextmenu",
			guard((e) => {
				const button = newTabButton(e);
				if (button) {
					e.preventDefault();
					e.stopPropagation();
					popup.openPopupAtScreen(e.screenX, e.screenY, true, e);
				}
			}),
			true,
		);
	}

	// Scrolls the selected tab into view if the New Tab row covers it.
	// Zen does not scroll to a tab that makes the list overflow (tabs.mjs #ensureTabIsVisible).
	// Runs once after a tab opens or is selected, not on user scrolls or list resizes.
	let revealTimer = 0;
	function scheduleRevealSelectedTab(delay) {
		window.clearTimeout(revealTimer);
		revealTimer = window.setTimeout(guard(revealSelectedTab), delay);
	}
	function revealSelectedTab() {
		const tab = gBrowser.selectedTab;
		const list = tab?.closest(".workspace-arrowscrollbox");
		const row = list?.querySelector(
			":scope > .zen-workspace-normal-tabs-section > #tabbrowser-arrowscrollbox-periphery",
		);
		if (
			!row ||
			tab.pinned ||
			gBrowser.tabContainer.hasAttribute("movingtab") ||
			getComputedStyle(row).position !== "sticky"
		) {
			return;
		}
		const t = tab.getBoundingClientRect(),
			r = row.getBoundingClientRect(),
			port = list.scrollbox.getBoundingClientRect();
		const underRow = t.bottom > r.top + 1 && t.top < r.bottom - 1;
		const outside = t.top < port.top - 1 || t.bottom > port.bottom + 1;
		if (t.height && (underRow || outside)) {
			// Uses the tab scroll margin from chrome.css, which keeps the tab clear of the row.
			tab.scrollIntoView({ block: "nearest", behavior: "smooth" });
		}
	}

	// For 600ms after a new tab opens, keep it in view on each frame.
	// Otherwise it shows behind the New Tab row until Zen's smooth scroll ends.
	let justOpened = null;
	function followNewTab(tab) {
		const until = performance.now() + 600;
		const step = () => {
			if (
				gBrowser.selectedTab !== tab ||
				!tab.isConnected ||
				performance.now() > until
			) {
				return;
			}
			const list = tab.closest(".workspace-arrowscrollbox");
			const row = list?.querySelector(
				":scope > .zen-workspace-normal-tabs-section > #tabbrowser-arrowscrollbox-periphery",
			);
			if (row && getComputedStyle(row).position === "sticky") {
				const t = tab.getBoundingClientRect(),
					r = row.getBoundingClientRect();
				if (t.height && t.bottom > r.top + 1 && t.top < r.bottom - 1) {
					tab.scrollIntoView({ block: "nearest", behavior: "instant" });
				}
			}
			requestAnimationFrame(guard(step));
		};
		requestAnimationFrame(guard(step));
	}

	// Removes the empty space that Zen adds after the end of each tab list.
	// Inline, because the scroll box is in a shadow tree. [eoh-no-overscroll] tells chrome.css.
	function trimOverscroll() {
		for (const list of document.querySelectorAll(
			".workspace-arrowscrollbox:not([eoh-no-overscroll])",
		)) {
			const box = list.scrollbox;
			if (box) {
				box.style.setProperty("padding-block-end", "0px", "important");
				list.setAttribute("eoh-no-overscroll", "true");
				box.addEventListener("scroll", guard(scheduleNewTabBackground), {
					passive: true,
				});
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
		toolbox.addEventListener("mousemove", guard(onPointerMove), {
			passive: true,
		});
		toolbox.addEventListener(
			"mouseleave",
			guard(() => {
				suppressUntilLeave = false;
				scheduleClose();
			}),
		);

		// Keep the overlay open while a menu or panel from the sidebar shows.
		window.addEventListener(
			"popupshown",
			guard((e) => {
				if (
					state !== "collapsed" &&
					e.target.localName !== "tooltip" &&
					isFromToolbox(e.target)
				) {
					openPopups.add(e.target);
				}
			}),
			true,
		);
		window.addEventListener(
			"popuphidden",
			guard((e) => {
				if (openPopups.delete(e.target)) {
					reevaluate();
				}
				repairSpaceIndicators();
			}),
			true,
		);

		// Keep the overlay open during a drag. Tab drag-and-drop needs a stable layout.
		toolbox.addEventListener(
			"dragstart",
			() => {
				dragging = true;
			},
			true,
		);
		// End the hold on dragend or mouseup.
		// A dragstart with no drag data (e.g. on the media player) has no dragend.
		for (const type of ["dragend", "mouseup"]) {
			window.addEventListener(
				type,
				guard(() => {
					if (dragging) {
						dragging = false;
						reevaluate();
					}
				}),
				true,
			);
		}

		// When a hold attribute or [movingtab] changes, check if the overlay can close.
		const mo = new MutationObserver(guard(reevaluate));
		mo.observe(root, { attributes: true, attributeFilter: HOLD_ATTRS });
		mo.observe(gBrowser.tabContainer, {
			attributes: true,
			attributeFilter: ["movingtab"],
		});

		repairSpaceIndicators(); // a row can be empty before the mod loads
		allowRenamingInOverlay();
		const card = document.getElementById("zen-toolbar-background");
		if (card) {
			new MutationObserver(guard(syncCardBackground)).observe(card, {
				attributes: true,
				attributeFilter: ["style"],
			});
		}
		addNewTabCreateMenu();
		fixContainerPanelPosition();
		// The New Tab row moves when tabs change or another space shows.
		for (const type of ["TabSelect", "TabOpen", "TabClose", "TabMove"]) {
			gBrowser.tabContainer.addEventListener(
				type,
				guard(scheduleNewTabBackground),
			);
		}
		gBrowser.tabContainer.addEventListener(
			"TabOpen",
			guard((e) => {
				justOpened = e.target;
			}),
		);
		gBrowser.tabContainer.addEventListener(
			"TabSelect",
			guard((e) => {
				if (e.target === justOpened) {
					justOpened = null;
					followNewTab(e.target);
				}
			}),
		);
		// 700ms: after Zen's open animation and smooth scroll end.
		for (const type of ["TabSelect", "TabOpen"]) {
			gBrowser.tabContainer.addEventListener(
				type,
				guard(() => scheduleRevealSelectedTab(700)),
			);
		}
		// Each space has its own tab list. Zen adds new spaces to this container.
		trimOverscroll();
		const spaces = document.getElementById("tabbrowser-arrowscrollbox");
		if (spaces) {
			new MutationObserver(
				guard(() => requestAnimationFrame(guard(trimOverscroll))),
			).observe(spaces, { childList: true });
		}

		// [zen-eoh-disabled] tells chrome.css that the mod is off, so it leaves the sidebar to Zen.
		// An "off" flag lets chrome.css work before this script reloads.
		root.removeAttribute("zen-eoh-enabled"); // versions 1.7.2-1.7.6 set this attribute
		const syncEnabled = () =>
			root.toggleAttribute(
				"zen-eoh-disabled",
				!!brokenReason || !Services.prefs.getBoolPref(`${PREF}enabled`, true),
			);
		syncEnabled();
		// When the layout changes (pref, compact mode, customize, fullscreen), collapse the overlay.
		// Do not open it again until the pointer leaves and comes back.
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
			`${PREF}enabled`,
		];
		for (const p of watched) {
			Services.prefs.addObserver(p, prefObserver);
		}
		new MutationObserver(prefObserver.observe).observe(root, {
			attributes: true,
			attributeFilter: RESET_ATTRS,
		});

		window.addEventListener(
			"unload",
			() => {
				clearTimer();
				for (const p of watched) {
					Services.prefs.removeObserver(p, prefObserver);
				}
			},
			{ once: true },
		);
	}

	const start = () => {
		try {
			init();
		} catch (e) {
			standDown(
				"couldn't start (a Zen update may have changed the sidebar)",
				e,
			);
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
