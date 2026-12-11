# Expand on Hover for Zen Browser

When you hover the collapsed vertical sidebar, the sidebar expands over the page. When you
move the pointer away, the sidebar collapses again. Firefox's "Expand sidebar on hover" works
the same way.

- **Icons stay in their positions.** These icons keep their collapsed positions: essentials,
  folders, tabs in folders, pinned tabs, the New Tab button and normal tabs. Only the labels
  appear.
  - The mod does not indent folder contents during hover, because Zen does not indent them
    when collapsed. A thin line in the left margin shows the tabs of an open folder.
  - A tab that plays sound keeps its speaker badge on the favicon, as in Firefox.
  - You can use Zen's own expanded layout with the essentials grid instead. Refer to
    [Preferences](#preferences).
- **Rows look like Firefox rows.** In the overlay, these changes occur:
  - Essentials become full-width rows with their site title, like Firefox's pinned tabs.
  - The space keeps its letter or icon, and its name shows next to it.
  - The highlight of the current tab and of the hovered tab has small rounded corners and an
    inset.
  - You can click each row across its full width, up to both edges of the card.
- **The New Tab button is always visible.**
  - When all tabs fit, the "+" button is directly after the last tab.
  - When the tabs overflow, the "+" button stays at the edge of the tab list. The tabs scroll
    behind it, as in Firefox's vertical tabs.
  - When Zen's "New tab button on top" is on, the button stays at the top, as in Chrome and
    Edge.
  - The button does not cover the media controls.
  - The tab list does not scroll past its last tab into empty space.
  - Hover does not move the tab list, the "+" button or the bottom buttons. They stay in their
    collapsed column. They do not move into Zen's expanded row.
  - To open Zen's "create" menu (new space, folder, split view, tab), long-press or
    right-click the "+" button.
- **The media player is next to the bottom button.** Zen's media player is next to the bottom
  button (Library). It does not use its own row, so the tab list does not become shorter on
  hover.
  - When you hover the player, it opens across the tab column, as in Zen. The playback buttons
    stay in their positions.
  - With `zen-layout`, the player keeps Zen's own row.
- **The overlay covers the page and does not push it.** The page keeps its size. Thus, hover
  does not resize a web page or change its layout. The URL bar and the window buttons stay in
  their positions.
- **The mod uses Zen's own styles.** During hover, the mod sets the attributes that Zen uses
  for its expanded sidebar. Thus, Zen's own styles show spaces, essentials, pinned tabs,
  folders and the space switcher. The mod does not copy these styles.
- **The overlay stays open when necessary.** It stays open in these conditions:
  - A context menu or panel from the sidebar is open.
  - You drag tabs.
  - You rename a tab or a folder.
  - You create a space.
- **The mod does not operate in some conditions.** The mod does nothing in these conditions:
  - The sidebar is pinned open.
  - Compact mode is on.
  - Customize mode is on.
  - DOM fullscreen is on.
  - Horizontal tabs are on.

  If you pin or collapse the sidebar during hover, the mod gives control back to Zen. The mod
  then waits until the pointer leaves the sidebar.

- The mod supports left and right sidebars, and both window-button layouts.

## Requirements

Zen's built-in mod store runs only CSS. The sidebar expansion needs a small script. Thus, you
must have a mod loader that can run JavaScript:

- **[Sine](https://github.com/CosmoCreeper/Sine)**:
  1. In Sine's settings, enable _Allow installing unsafe JS_.
  2. Install this repository as a mod. `theme.json` declares the CSS, the script and the
     preferences.
- **fx-autoconfig**:
  1. Copy `expand-on-hover.uc.js` to `chrome/JS/`.
  2. Copy `chrome.css` to `chrome/CSS/`. As an alternative, `@import` it from
     `userChrome.css`.

The mod was tested with Zen 1.24.3b and Sine 2.3.3. The test installed the mod through Sine's
own `installMod()`. Then Sine loaded the mod in an open window and at browser startup.

## Preferences

| Pref                                          | Default     | Meaning                                                                                                                                           |
| --------------------------------------------- | ----------- | ------------------------------------------------------------------------------------------------------------------------------------------------- |
| `mod.expand-on-hover.enabled`                 | `true`      | Turns the mod on or off.                                                                                                                          |
| `mod.expand-on-hover.width`                   | `"260"`     | Width of the overlay: `220`, `260` (as in Firefox), `300`, `340`, or `saved` for Zen's own sidebar width.                                         |
| `mod.expand-on-hover.open-delay`              | `"200"`     | Time in ms that the pointer must stay before the sidebar expands (0, 50, 100, 200, 350, 500, 800).                                                |
| `mod.expand-on-hover.close-delay`             | `"200"`     | Time in ms after the pointer leaves before the sidebar collapses (0, 50, 100, 200, 350, 500).                                                     |
| `mod.expand-on-hover.animation-duration`      | `"default"` | `50`, `100`, `150` or `200` (as in Firefox) ms, or `default` (220 ms to open, 160 ms to close).                                                   |
| `mod.expand-on-hover.zen-layout`              | `false`     | Uses Zen's expanded layout (essentials grid, taller rows). With this layout, rows move when the sidebar expands.                                  |
| `mod.expand-on-hover.disable-click-animation` | `false`     | Turns off Zen's shrink animation when you click a tab.                                                                                            |
| `mod.expand-on-hover.disable-animation`       | `false`     | Stops the expand animation. The mod also stops it when _reduce motion_ is on.                                                                     |
| `mod.expand-on-hover.library-float`           | `false`     | Zen's Library shows over the left part of the page. Without this pref, the Library pushes the page right, and its right part goes off the screen. |
| `mod.expand-on-hover.library-right`           | `false`     | With `library-float`: the Library comes in from the right edge. The sidebar on the left stays visible.                                            |

Sine shows these prefs as settings. With fx-autoconfig, set them in `about:config`. The delays
are strings because Sine has no number preference type.

## Performance

These values come from headless Zen 1.24.3b with software rendering and approximately 100
tabs. The table compares the mod with Zen's own sidebar toggle button. In both cases, the
pointer was on the sidebar.

|                                         | Hover expand (this mod)                               | Zen's own toggle                    |
| --------------------------------------- | ----------------------------------------------------- | ----------------------------------- |
| Web page resized                        | **never** (0 resize events, viewport width unchanged) | each time (1212 → 1086 px and back) |
| Chrome layout time for each expand      | 24–38 ms                                              | 21–40 ms                            |
| Slowest chrome frame during expand      | 100 ms                                                | 83–100 ms                           |
| Work when idle (pointer not on sidebar) | 0 reflows, 0 long frames                              | n/a                                 |

- The mod listens only for `mouseenter` and `mouseleave` on the sidebar. It does not use
  `mousemove` handlers or polling.
- The mod makes all writes in one batch. Thus, a second hover costs one style and layout pass.
- The mod writes values on `:root` only when they change. A change on `:root` restyles the
  full window.
- The expand animation uses only two `transform` animations. The compositor runs them off the
  main thread. Thus, the animation stays smooth when Zen lays out a long tab list or when the
  CPU is busy.
  - The sidebar clips its content and slides. At the same time, the content slides by the same
    distance in the opposite direction.
  - Thus, the clip edge moves open and shows the titles, and each icon stays in its position.
  - With 100 tabs on one busy CPU core, this method decreased the main-thread work for each
    open by half, compared with v1.6. v1.6 also faded each title and started approximately 200
    of Zen's own transitions.
- The icons stay in their positions, so the essentials box keeps its size. Thus, Zen's
  essentials `ResizeObserver` does not change the tab-list padding on each hover.

## Known behaviour

- The default overlay width is 260 px, as in Firefox. With the `saved` option, the overlay
  uses your saved Zen sidebar width.
- The mod hides the splitter on the overlay. Thus, hover cannot change your saved width.
- On the first hover after Zen starts, icons can move by one or two pixels shortly after the
  sidebar opens. During this time, the mod measures your layout. Later hovers use the same
  measurements.
- With a right sidebar, the overlay expands to the left. Icons keep their vertical position,
  but not their horizontal position.

## When Zen updates

The mod uses Zen internals, and a Zen update can change them. Thus, the mod has these
failsafes:

- If an error occurs in the mod, the mod sets the sidebar back to Zen's normal collapsed
  state. The sidebar never stays half-expanded. After three errors, the mod turns itself off
  for the session.
- Each time the overlay opens, the mod does these checks:
  - The overlay has its correct width.
  - The web page did not move or change size.

  If a check fails, the sidebar collapses. The mod then turns itself off until Zen restarts,
  and gives full control of the sidebar back to Zen.
  - A Zen toast shows this one time ("Expand on Hover turned off").
  - The Browser Console (`Ctrl+Shift+J`) shows the exact reason as `[expand-on-hover] ...`.

- The mod connects to some Zen functions (Library, rename). If Zen renames these functions,
  the mod uses Zen's plain behaviour.

After a Zen update, run the smoke test. For the setup, refer to [Tests](#tests). Each line must
show `PASS`:

```sh
python3 tests/mn.py 28555 tests/smoke.js /tmp/smoke
```

`tests/selfcheck.js` simulates a broken update. It makes sure that the mod turns itself off.
Run it last, because the mod stays off until Zen restarts.

## Tests

Each regression test (`tests/regress/*.js`) runs in its own new headless Zen. Each test shows
`PASS` or `FAIL` for each check. Some checks examine the pixels of the sidebar. Each test saves
a screenshot of its final state to `/tmp/eoh-tests`.

```sh
python3 tests/run.py                 # temporary profile
python3 tests/run.py --real          # copy of your own profile (your theme, tabs, folders)
python3 tests/run.py media rows      # only the named tests
python3 tests/run.py --mod <dir>     # a different copy of the mod, e.g. a worktree of an old commit
```

`ZEN_BIN` sets a different Zen binary. `ZEN_PROFILE` sets the profile that `--real` copies.

To add a test:

1. Create a `tests/regress/<name>.js` file.
2. Divide the file into steps with `//@move X Y` and `//@shot NAME` lines.
3. Start each step with `const T = Services.wm.getMostRecentWindow("navigator:browser").T`.
4. Record each result with `T.check(name, condition, detail)`.

The helpers are in `tests/regress/_lib.js`.

The older scripts below also control a headless Zen through Marionette. They examine:

- hover timing
- overlay geometry (the page width must not change)
- the position of each favicon (it must not change)
- the overlay staying open for context menus and drags
- pin and unpin during hover, and compact mode
- the right sidebar and reversed window buttons
- many spaces
- the preferences
- web-page and chrome performance (`p3.js`, `p7.js`, `p10.js`)
- installation through Sine (`s1.js`, `s2.js`)

```sh
MOZ_REMOTE_ALLOW_SYSTEM_ACCESS=1 zen-bin --headless --marionette --no-remote --profile <throwaway-profile> &
# the profile's user.js must have: user_pref("marionette.port", 28555); user_pref("zen.welcome-screen.seen", true);
for t in t1 t3 t4 t5 t6 t7; do python3 tests/mn.py 28555 tests/$t.js /tmp/$t; done
```

`t1.js` and `t7.js` load the mod from an absolute path near the top of the file. If you move
the folder, change this path. `t4` to `t6` and the `p*` tests use helpers that `t1` and `p1`
define. Thus, run `t1` and `p1` first.

## License

Copyright (C) 2026 Rishabh672003. Licensed under the [GNU General Public License v3.0](LICENSE)
or (at your option) any later version.
