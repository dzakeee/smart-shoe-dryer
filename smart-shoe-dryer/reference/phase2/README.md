# Smart Shoe Dryer — Phase 2
**Digital twin · analytics · history · scheduler · device health**

Builds directly on Phase 1. `flow.json` here is **standalone** — it already contains the Phase 1 core, so import this one file (don't stack both).

---

## Files
| File | Purpose |
|---|---|
| `flow.json` | Import this. 20 nodes, 4 in-app views, one 97 KB `ui-template`. |
| `template.vue` | Assembled source (shell → views → script → style). |
| `template.part1/2/3` + `extra.css` | Editable fragments. |
| `build-template.js` | Concats fragments + reuses Phase 1 CSS → `template.vue`. |
| `gen.js` | Rebuilds `flow.json` from `template.vue`. |

Rebuild loop: edit a part → `node build-template.js` → `node gen.js` → re-import.

---

## 1. Install
Same as Phase 1: only **`@flowfuse/node-red-dashboard`** (+ built-ins). Nothing new.

## 2. Import & run
Import `flow.json` → Deploy → open `/ui/chamber`.
The rail (desktop) / tab bar (mobile) now switches between **Chamber · Twin · History · Health · Theme** — all inside one Vue component, so state and theme stay live across views.

The simulator (`inj-sim`, 5 s JSON telemetry) is on by default so every new card has data immediately. Kill it with flow context `sd:sim = "false"` when real hardware is connected.

---

## 3. What's new

### Digital twin (`Twin` view)
Animated SVG cross-section (`440×300`):
- Two fans spin **only when `fan:1`** (`@keyframes fanSpin`, counter-rotating).
- 18 airflow particles fall over the shoes, paused when fans are off.
- Mist rect opacity tracks RH; mercury column tracks temperature (10–50 °C); DHT22 chip flashes on each reading.
- `FAULT` → red flicker (`steps(2)`), suppressed under reduced-motion.

### Analytics (all labelled **estimate**)
| Metric | Formula |
|---|---|
| Dew point | Magnus: `γ = 17.27t/(237.7+t) + ln(RH/100)`, `Td = 237.7γ/(17.27−γ)` |
| Absolute humidity | `216.7 · RH/100 · 6.112 · e^(17.67t/(243.5+t)) / (273.15+t)` g/m³ |
| Vapour pressure | `6.112 · e^(17.67t/(243.5+t)) · RH/100` hPa |
| Shoe dampness | RH bands: ≥85 Soaked · 66–84 Damp · 46–65 Almost dry · ≤45 Dry |
| Drying ETA | OLS regression on last 10 min RH → 45 %; needs ≥6 pts |
| Confidence | **low** if span < 5 min or R² < 0.45 |
| Drying speed | ΔRH per 10 min, gauge 0–8 %/10 min |
| Anomalies | RH flat after 20 min running · temp rise > 2.5 °C/min · rate > 12 %/10 min |

Server-side, `fn-read` additionally enforces the real device rules: auto-stop when RH ≤ 45 % for 5 continuous min **after 15 min**, and immediate `STOP` at ≥ 45 °C.

### Session history
- `fn-read` records each RUNNING→DONE/FAULT/IDLE transition into flow context `sd:sessions` (max 40, samples down-sampled to ≤120).
- Table: started · planned · actual · end-reason chip · start→end RH.
- **Click one row** → replay curve. **Pick two** → overlay compare (both normalised to their own run length).
- Calendar heatmap: 26 weeks × 7 days, 5 intensity levels from session counts, plus totals / busiest day / success rate.

**Make it survive restarts:** enable file-backed context in `settings.js`:
```js
contextStorage: {
  default: { module: 'localfilesystem' }
}
```

### Scheduler
- Add slots (weekday · HH:MM · 60/90/120) in the History view; they persist to `localStorage` and are pushed to the runtime via `SCHEDULE_SET`.
- `inj-sched` ticks every 60 s → `fn-sched` compares weekday+HH:MM, fires once per minute (`sd:lastFired`).
- **Online** → publishes `START n` to `/cmd`. **Offline** → no command; emits a queued warning + toast.
- Next-run label is computed client-side from the same Mon=0 weekday mapping.

### Device health
Broker, RSSI quality, uptime, telemetry rate, last-seen, fault count, 4-bar signal chart, and a read-only topic map with the public-broker warning.

---

## 4. Flow wiring (no cycles)
```
mqtt telemetry/state/status ─┐
inject sim 5s ───────────────┼→ fn-read → sw-routeA ─(ui)─→ ui-template
inject online @deploy ───────┘                    └─(mqtt)→ out-cmd → /cmd

ui-template ─(cmd/schedule)→ fn-cmd → sw-routeB ─(ui)→ ui-notification
                                       └─(mqtt)→ out-cmd

inject 60s → fn-sched → sw-routeC ─(ui)→ ui-template
                           └─(mqtt)→ out-cmd
```
`fn-read` and `fn-sched` never send back to nodes that send to them, so there is no feedback loop. State lives in flow context (`sd:state`, `sd:sessions`, `sd:schedule`, `sd:online`, …).

---

## 5. Test
Same mosquitto steps as Phase 1, plus:

```powershell
# close a session (should appear in History + calendar)
mosquitto_pub -h broker.hivemq.com -p 1883 -t "shoedryer/esp32-01/state" -m '{"state":"DONE","fan":0,"duration_min":90,"remain_s":0,"reason":"dry"}' -r -q 1

# offline, then let a scheduled slot pass → queued warning, no START
mosquitto_pub -h broker.hivemq.com -p 1883 -t "shoedryer/esp32-01/status" -m "offline" -r -q 1
```

Checklist:
- [ ] Twin fans spin on, stop when `fan:0`; mist opacity follows RH; mercury follows temp.
- [ ] Dew point / AH / dampness update without NaN when data is missing.
- [ ] ETA shows `low confidence` with < 5 min of samples, `stalled` when RH is flat.
- [ ] Finish a run → row in History, cell lights in calendar, replay curve draws.
- [ ] Pick two rows → two-colour overlay.
- [ ] Add a schedule slot 2 min ahead → fires only when online.
- [ ] Health bars match RSSI; telemetry rate ≈ 12/min.

---

## 6. Notes / limits
- History hydration happens on the next retained `/state` or session end; a hard refresh mid-cycle may briefly show an empty table until the device re-reports.
- Scheduler is server-side and only runs while Node-RED is up; no catch-up for missed slots.
- Calendar dates use ISO (UTC) day keys — a run at 00:30 local may land on the previous UTC day.
- `LocalStorage` holds theme, accent and schedule mirror; sessions live in Node-RED context.
- Group height is 24 rows; Dashboard treats it as a **min-height**, so the card grows with each view. Trim it in the editor if you want a denser page.

---

**Say `next` for Phase 3** — toasts/browser notifications, Telegram, chime, streaks + badges, energy/cost, command palette (Ctrl/Cmd+K), mission log, CSV/PNG export, PWA manifest, guest view, command rate-limit.