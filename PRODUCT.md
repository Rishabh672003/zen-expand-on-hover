# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Users

Primarily the author, in their own daily Zen setup: a collapsed vertical sidebar, a Firefox theme applied through the zen-firefox-themes mod, Hyprland on Linux. The repo is public (GPL-3.0) and other Zen users may install it through Sine, but the author's workflow decides trade-offs.

## Product Purpose

Expand on Hover is a Zen Browser mod. Hovering the collapsed vertical sidebar expands it as an overlay so tab titles can be read and clicked, then collapses it when the pointer leaves, the way Firefox's "Expand sidebar on hover" works. Success: hovering feels like a native Zen feature, nothing jumps, and every row responds to a click right up to its edges.

## Positioning

Zen first: the overlay switches on Zen's own expanded-sidebar attributes, so spaces, essentials, pinned tabs, folders and the space switcher render with Zen's styling rather than a copy of it. Firefox is the reference for behaviour only (icons stay fixed, the page is overlaid and never pushed, labels appear). Where Zen and Firefox differ visually, match Zen's expanded sidebar.

## Operating Context

- Runs inside Zen's browser chrome (Gecko HTML/CSS/JS), loaded by the Sine mod loader with unsafe JS enabled, or by fx-autoconfig.
- Files: `chrome.css`, `expand-on-hover.uc.js`, `preferences.json` (Sine settings UI), `theme.json` (mod manifest).
- Tested against Zen 1.24.3b and Sine 2.3.3. Zen updates can change its markup and styles, so the mod is rechecked after each update.
- Verification: `tests/run.py` runs `tests/regress/*.js` in a fresh headless Zen (`--real` uses a copy of the real profile); `tests/mn.py` drives a visible test Zen over Marionette.

## Capabilities and Constraints

Non-negotiable:

- Icons never move: essentials, folders, pinned tabs, the New Tab button and normal tabs keep their exact collapsed positions while expanded.
- The page never resizes: the sidebar overlays the content; web pages are never re-laid-out.
- Works with any Zen theme: no hard-coded colours; theme mods such as zen-firefox-themes must still apply.
- Every option and fix has a regression test, run before shipping.

Other confirmed behaviour:

- Left and right sidebars and both window-button layouts are supported.
- Stays open while a sidebar context menu or panel is showing, while dragging tabs, renaming, or creating a space.
- Inactive when the sidebar is pinned open, in compact mode, customize mode, DOM fullscreen, or with horizontal tabs.
- Options live under `mod.expand-on-hover.*` (width, open/close delay, animation duration, Zen layout, click animation, reveal animation, Library float/right).

## Brand Commitments

Name: "Expand on Hover" (repo `zen-expand-on-hover`). No logo or visual identity of its own; its look is Zen's.

## Evidence on Hand

- `README.md`: feature list, requirements, preferences table.
- `tests/regress/`: the regression checks that define expected behaviour.
- No published users, reviews or download figures; don't claim any.

## Product Principles

1. Zen's own styling over a copy of it; add mod-specific visuals only where Zen has nothing to reuse.
2. Nothing moves that the user didn't move: no jumping icons, rows or tab-list scroll on expand or collapse.
3. The user's theme wins: everything inherits Zen's and the theme's colours.
4. A fix isn't done until a regression test covers it.

## Accessibility & Inclusion

The reveal animation is skipped under the system's reduce-motion setting and can be turned off with `mod.expand-on-hover.disable-animation`.
