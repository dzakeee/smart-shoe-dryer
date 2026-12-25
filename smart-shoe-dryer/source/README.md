# source/ — how `flow/flow.json` is generated

`flow/flow.json` is **generated**. The UI lives in three fragments plus three CSS files; `gen.js`
embeds the assembled SFC into the `ui-template` node.

```
template.part1.html ─┐
template.part2.html ─┼─ build-template.js ─→ template.vue ─┐
template.part3.js  ──┘                                     ├─ gen.js ─→ ../flow/flow.json
base.css + extra.css + phase3.css ─────────────────────────┘

make-icons.js ─→ icons.json ────────────────────────────────┘   (embedded as base64 in fn-asset)
```

## Rebuild loop

Run from this folder:

```bash
node build-template.js     # fragments + CSS → template.vue
node gen.js                # template.vue + icons.json → ../flow/flow.json
node ../tools/selftest.js  # must end: ALL CHECKS PASSED (47 passed)
node make-icons.js         # only when you want different app icons → icons.json
```

Then re-import `flow/flow.json` in Node-RED and deploy.

## File map

| File | Contents |
|---|---|
| `template.part1.html` | app shell, desktop icon rail, mobile bottom nav, hero deck, control deck, "At a glance" insights |
| `template.part2.html` | digital twin, history, health, streaks & badges, mission log, settings sheet, command palette, shortcut sheet |
| `template.part3.js` | entire component script: data, computeds, methods, MQTT ingest, exports, PWA setup |
| `base.css` | design tokens, four themes, accent variables, core layout (shared with phase 1) |
| `extra.css` | phase 2 surfaces: twin, history, calendar heatmap, health |
| `phase3.css` | phase 3 surfaces: palette, badges, log, settings, guest, light-theme overrides |
| `template.vue` | generated — do not hand-edit |
| `gen.js` | node graph, function bodies, wiring, embedded icons/SW/manifest |
| `icons.json` | base64 PNG 192 + 512 (pure zlib, no image deps) |
| `icon-preview-512.png` | visual check of the generated icon |

## Invariants — re-check after any edit

1. **Acyclic.** MQTT/inject → `fn-read` → switches → `tmpl-shell`. The only return path is the
   template's `send()` → `fn-cmd` → `out-cmd`.
2. **One property per switch.** `sw-routeA` tests `msg.ui`; `sw-routeN` tests `msg.notify`;
   `sw-routeB`/`sw-routeC` test `msg.ui`. Never merge them — a second rule in the same switch
   re-tests the same property and `notify` objects would reach the `/cmd` topic.
3. **`nnull`, not `nonnull`.** The latter is silently an invalid rule type.
4. **`wires.length === outputs === rules.length`** on every switch.
5. **`format: tpl`** on `tmpl-shell`, `templateScope: 'local'`, `storeOutMessages: true`,
   `passthru: true`, `resendOnRefresh: true`.
6. **Prefix** `shoedryer/esp32-01` as `const PREFIX` in exactly three functions: `fn-read`,
   `fn-cmd`, `fn-sched`. Change all three together (and `const P` in `tools/selftest.js`).
7. **Guest mode never calls `send()`**; the server rate limit (6/min) and duplicate-START guard
   stay in `fn-cmd`.
8. **No invented sensor data.** Derived values (energy, cost, ETA, dew point) stay labelled as
   estimates.
9. **No external CDNs** except Google Fonts with system fallbacks. No new npm packages beyond
   `@flowfuse/node-red-dashboard`.

`node ../tools/selftest.js` asserts 1–5 and the runtime behaviour of the function nodes, so a
regression shows up as a named failing check rather than a broken dashboard.