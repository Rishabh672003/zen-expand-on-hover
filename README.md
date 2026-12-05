# Expand on Hover for Zen Browser

Hover the collapsed vertical sidebar and it expands over the page, the way Firefox's
"Expand sidebar on hover" does. Move away and it collapses again.

- **Icons stay where they are.** Essentials, folders, tabs inside folders, pinned tabs, the
  New Tab button and normal tabs keep their exact collapsed positions; only the labels appear.
  (Folder contents aren't indented while hovering, since they aren't when collapsed; a faint
  line in the left margin marks an open folder's tabs instead.) A tab
  playing sound keeps its speaker badge on the favicon, like Firefox's expand-on-hover. (Optionally, use Zen's own expanded layout
  with the essentials grid instead; see Preferences.)
- **Firefox-like rows.** In the hover overlay essentials become full-width rows with their
  site title (like Firefox's pinned tabs), the space keeps its letter/icon with the name next
  to it, the current/hovered tab highlight is slightly rounded and inset, and every row is
  clickable right up to both edges of the card.
- **New Tab button always visible.** While the tabs fit, the "+" sits right after the last tab;
  once they overflow it stays pinned to the edge of the tab list and the tabs scroll behind it,
  like Firefox's vertical tabs (at the top instead if Zen's "New tab button on top" is on, like
  Chrome's and Edge's). It stays clear of the media controls, and the list no longer scrolls
  past its last tab into empty space. Hovering never moves the tab list, the "+" or the bottom
  buttons: they keep their collapsed column instead of Zen's expanded row. Long-press or right-click it
  for Zen's "create" menu (new space, folder, split view, tab).
- **Media player beside the bottom button.** Zen's player sits next to the bottom button
  (Library) instead of in its own row, so the tab list doesn't shorten when you hover. Hovering
  the player opens it across the tab column, like Zen's own, with the playback buttons staying
  put. (With `zen-layout` it keeps Zen's own row.)
- **Overlays, never pushes.** The page keeps its size, so web pages are never resized or
  re-laid-out on hover. The URL bar and window buttons stay where they are.
- **Uses Zen's own styles.** While hovered, the mod sets the same attributes Zen uses for its
  expanded sidebar, so spaces, essentials, pinned tabs, folders and the space switcher render
  with Zen's own styling rather than a copy of it.
- **Stays open when it should:** while a context menu or panel opened from the sidebar is
  showing, while you drag tabs, rename a tab or folder, or create a space.
- **Stays out of the way:** it does nothing when the sidebar is pinned open, in compact mode,
  in customize mode, in DOM fullscreen, or with horizontal tabs. If you pin or collapse the
  sidebar while hovering it, it hands control back to Zen and waits until the pointer leaves.
- Left and right sidebars and both window-button layouts are supported.

## Requirements

Zen's built-in mod store only runs CSS, and expanding the sidebar needs a small script, so a
JS-capable mod loader is required:

- **[Sine](https://github.com/CosmoCreeper/Sine)**: enable *Allow installing unsafe JS* in
  Sine's settings, then install this repo as a mod. `theme.json` declares the CSS, the script
  and the preferences.
- **fx-autoconfig**: copy `expand-on-hover.uc.js` to `chrome/JS/` and `chrome.css` to
  `chrome/CSS/` (or `@import` it from `userChrome.css`).

Tested against Zen 1.24.3b and Sine 2.3.3: installed through Sine's own `installMod()`, then
loaded by Sine both in an open window and at browser startup.

## Preferences

| Pref | Default | Meaning |
| --- | --- | --- |
| `mod.expand-on-hover.enabled` | `true` | Turn the behaviour on or off |
| `mod.expand-on-hover.width` | `"260"` | Width when expanded on hover: `220`, `260` (like Firefox), `300`, `340`, or `saved` for Zen's own sidebar width |
| `mod.expand-on-hover.open-delay` | `"200"` | ms the pointer must rest before expanding (0, 50, 100, 200, 350, 500, 800) |
| `mod.expand-on-hover.close-delay` | `"200"` | ms after leaving before collapsing (0, 50, 100, 200, 350, 500) |
| `mod.expand-on-hover.animation-duration` | `"default"` | `50`, `100`, `150`, `200` (Firefox's) ms, or `default` (220 ms open, 160 ms close) |
| `mod.expand-on-hover.zen-layout` | `false` | Use Zen's expanded layout (essentials grid, taller rows). Rows then move when it expands |
| `mod.expand-on-hover.disable-click-animation` | `false` | Turn off Zen's shrink animation when clicking a tab |
| `mod.expand-on-hover.disable-animation` | `false` | Skip the reveal animation (also skipped under *reduce motion*) |
| `mod.expand-on-hover.library-float` | `false` | Zen's Library floats over the page (covering its left part) instead of sliding the page right, which pushes its right part off-screen |
| `mod.expand-on-hover.library-right` | `false` | With `library-float`: the Library slides in from the right edge (sidebar on the left stays visible) |

Sine shows these as settings. With fx-autoconfig, set them in `about:config`. Delays are
strings because Sine has no number preference type.

## Performance

Measured in headless Zen 1.24.3b (software rendering) with about 100 tabs, compared with Zen's
own sidebar toggle button (pointer on the sidebar in both cases):

| | Hover expand (this mod) | Zen's own toggle |
| --- | --- | --- |
| Web page resized | **never** (0 resize events, viewport width unchanged) | every time (1212 → 1086 px and back) |
| Chrome layout time per expand | 24–38 ms | 21–40 ms |
| Worst chrome frame on expand | 100 ms | 83–100 ms |
| Work while idle (pointer elsewhere) | 0 reflows, 0 long frames | n/a |

- It only listens for `mouseenter`/`mouseleave` on the sidebar, with no `mousemove`
  handling or polling.
- All writes happen in one batch, so a repeat hover costs one style and layout pass. Values
  on `:root` are only written when they change, because any change there restyles the whole
  window.
- The reveal is exactly two `transform` animations, which the compositor runs off the main
  thread, so it stays smooth even while Zen lays out a long tab list or the CPU is busy. The
  sidebar clips its content and slides while the content counter-slides by the same amount,
  so the clipping edge sweeps open, uncovering the titles, while every icon stays still. With
  100 tabs on one busy CPU core this halved the main-thread work per open compared to v1.6
  (which also faded every title and set off ~200 of Zen's own transitions).
- With icons kept in place, the essentials box keeps its size, so Zen's essentials
  `ResizeObserver` doesn't re-pad the tab list on every hover.

## Known behaviour

- The expanded width is 260 px by default (like Firefox), or your saved Zen sidebar width
  with the `saved` option. The splitter is hidden on the temporary overlay so hovering can't
  change your saved width.
- On the first hover after starting Zen, icons may settle by a pixel or two shortly after
  opening while the mod measures your layout; later hovers reuse the measurements.
- With a right-side sidebar the panel grows to the left, so icons keep their vertical position
  but not their horizontal one.

## When Zen updates

The mod relies on Zen internals that an update can change, so it fails safe:

- An error in the mod resets the sidebar to Zen's normal collapsed state; it never stays
  half-expanded. Three errors switch the mod off for the session.
- Each time the overlay opens, the mod checks that it reached its width and that the web page
  didn't move or resize. If either fails, it collapses and switches itself off until Zen
  restarts, handing the sidebar back to Zen entirely. A Zen toast says so once ("Expand on Hover
  turned off"); the exact reason is logged in the Browser Console (`Ctrl+Shift+J`) as
  `[expand-on-hover] ...`.
- Hooks into Zen functions (Library, renaming) fall back to Zen's plain behaviour if Zen
  renames them.

After a Zen update, run the smoke test (setup below). Every line should say `PASS`:

```sh
python3 tests/mn.py 28555 tests/smoke.js /tmp/smoke
```

`tests/selfcheck.js` fakes a broken update to prove the mod switches itself off; run it last,
as it leaves the mod off until restart.

## Tests

Regression suite: each `tests/regress/*.js` runs in its own fresh headless Zen and prints
`PASS`/`FAIL` per check, including pixel checks on the drawn sidebar. Screenshots of each test's
final state go to `/tmp/eoh-tests`.

```sh
python3 tests/run.py                 # throwaway profile
python3 tests/run.py --real          # copy of your own profile (your theme, tabs, folders)
python3 tests/run.py media rows      # only some tests
python3 tests/run.py --mod <dir>     # another copy of the mod, e.g. an old commit's worktree
```

`ZEN_BIN` and `ZEN_PROFILE` override the Zen binary and the profile `--real` copies. A new test is
a `tests/regress/<name>.js` file of steps split by `//@move X Y` / `//@shot NAME` lines; each
step starts with `const T = Services.wm.getMostRecentWindow("navigator:browser").T` and records
results with `T.check(name, condition, detail)`. Helpers are in `tests/regress/_lib.js`.

The older one-off scripts below drive a headless Zen through Marionette too. They cover:

- hover timing
- overlay geometry (page width must not change)
- every favicon staying at the same position
- context-menu hold and drag hold
- pin and unpin while hovered, and compact mode
- right-side sidebar and reversed window buttons
- multiple spaces
- the preferences
- web-page and chrome performance (`p3.js`, `p7.js`, `p10.js`)
- installing through Sine (`s1.js`, `s2.js`)

```sh
MOZ_REMOTE_ALLOW_SYSTEM_ACCESS=1 zen-bin --headless --marionette --no-remote --profile <throwaway-profile> &
# the profile's user.js needs: user_pref("marionette.port", 28555); user_pref("zen.welcome-screen.seen", true);
for t in t1 t3 t4 t5 t6 t7; do python3 tests/mn.py 28555 tests/$t.js /tmp/$t; done
```

`t1.js` and `t7.js` load the mod from an absolute path near the top. Change it if you move the
folder. `t4`–`t6` and the `p*` tests reuse helpers that `t1`/`p1` define, so run those first.

## License

Copyright (C) 2026 Rishabh672003. Licensed under the [GNU General Public License v3.0](LICENSE)
or (at your option) any later version.
