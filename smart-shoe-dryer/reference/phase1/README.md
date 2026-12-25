# Smart Shoe Dryer — Phase 1 (Core)
**Dashboard 2.0 (@flowfuse/node-red-dashboard) · import-ready flow + sim**

![nodes](https://img.shields.io/badge/Phase%201-core-blue) ![mqtt](https://img.shields.io/badge/MQTT-HiveMQ%201883-informational)

---

## What you got
One file to import — no code to copy/paste by hand:

- **`flow.json`** → Node-RED: *Menu → Import → (paste) → Deploy*. 17 nodes.
- **`template.vue`** → the exact source embedded in `ui-template` (review/edit here first if you want to tweak).
- **`gen.js`** → regenerates `flow.json` from `template.vue` (`node gen.js`).
- This file → install notes, simulator, test steps.

The `ui-template` node's `format` field embeds the full Vue SFC (~62 KB) — template + script + style. You never open the template editor unless you want to.

---

## 1. Palettes to install
1. **`@flowfuse/node-red-dashboard`** — Dashboard 2.0. (Required.)
2. Built-ins used: `mqtt in/out`, `mqtt-broker`, `inject`, `function`, `switch`, `ui-base`, `ui-page`, `ui-group`, `ui-theme`, `ui-template`, `ui-notification`.
   - No other palettes needed for Phase 1.
3. (Phase 2/3 will add e.g. `node-red-contrib-cron` / file context — not now.)

Install: *Manage palette → Install → search `@flowfuse/node-red-dashboard` → Install.*

---

## 2. Import the flow
1. Node-RED editor → **Import** → paste contents of `flow.json` → Deploy.
2. You should see one tab: **Smart Shoe Dryer — Phase 1 (Core)** with a single Dashboard page.
3. Open **`http://<host>:1880/ui/chamber`** — that's your dashboard.

**What renders:**
- Dashboard's own chrome is blanked by design (`bgPage` transparent, gaps 0, `.sd` fills the page).
- The `ui-template` draws everything: aurora background reacting to state, left rail on desktop, floating tab bar on mobile, hero state tile, control deck, countdown ring, temp/RH gauges with sparklines, last-cycle card, live chart (15 min / 1 h / 24 h), appearance sheet (4 themes + 6 accents, persisted in `localStorage`), toasts.

---

## 3. MQTT wiring (already in the flow)
- **Broker (config node `cfg-mqtt`):** `broker.hivemq.com:1883`, clean session, **Last-Will** `shoedryer/esp32-01/status = "offline"` retained QoS1.
  - ⚠️ Public HiveMQ broker is open — anyone can publish to your prefix. For production, move to a private broker with username/password + TLS and set `usetls: true` in `cfg-mqtt`.
- **Inputs:** …`/telemetry` (auto), …`/state` (retained), …`/status` (retained).
- **Output:** `out-cmd` → `shoedryer/esp32-01/cmd` QoS1, plain text: `START`, `START 60/90/120`, `STOP`.
- **Edit the prefix in ONE place:** `fn-read` and `fn-cmd` both declare `const PREFIX = 'shoedryer/esp32-01';`
  Also update the MQTT topics + `cfg-mqtt.willTopic` if you change it.

Deploy-time niceties:
- `inj-will` fires once at deploy → sends retained status `online` (so a just-deployed Node-RED without hardware still shows Live in the UI).
- `inj-sim` repeats fake telemetry every 5 s (`payloadType: JSON`): `RUNNING`, 24.1 °C, 78 %RH, 90 min, remaining 4320 s, RSSI −58, uptime 1800 s.

### Simulator — preview without hardware
The sim is **on by default** (fake telemetry flows in immediately). To stop it, set flow context `sd:sim = "false"` (add a *Change* node or the Inject node's props) — real telemetry then takes over unfiltered. The gate in `fn-read` only suppresses fake data when you explicitly set `sd:sim` to `'false'`.

---

## 4. Device rules (server-side, in `fn-read`)
- **Over-temp:** if `t >= 45 °C` while `RUNNING` → send `STOP`, log reason `over_temp`, state → DONE, fan 0.
- **Dry auto-stop:** if running ≥ 15 min and RH ≤ 45 % for a continuous 5 min → send `STOP`, reason `dry`.
- Retained `/state` mirrors the device state; `/status` drives the Live/Offline badge.
- `STOP` (manual) clears the timer, sets reason `manual`.

Every UI update goes out as `{ ui: { kind, … } }` and the `switch` node routes UI → template, MQTT → `out-cmd`. Commands from the deck come back into `fn-cmd` → routed to `/cmd` + toast ack.

---

## 5. Test with mosquitto (no hardware)
Install mosquitto clients (`apt install mosquitto-clients` / `brew install mosquitto` / Windows: Mosquitto binaries).

```powershell
# 1) watch everything on this prefix
mosquitto_sub -h broker.hivemq.com -p 1883 -t "shoedryer/esp32-01/#" -v

# 2) fake a retained "online" + state + one telemetry packet
mosquitto_pub -h broker.hivemq.com -p 1883 -t "shoedryer/esp32-01/status" -m "online" -r -q 1
mosquitto_pub -h broker.hivemq.com -p 1883 -t "shoedryer/esp32-01/state"   -m '{"state":"RUNNING","fan":1,"duration_min":90,"remain_s":5400,"reason":"boot"}' -r -q 1
mosquitto_pub -h broker.hivemq.com -p 1883 -t "shoedryer/esp32-01/telemetry" -m '{"t":24.1,"h":78.0,"fan":1,"state":"RUNNING","duration_min":90,"remain_s":5400,"rssi":-58,"uptime_s":1800}'

# 3) send a command the way the dashboard does
mosquitto_pub -h broker.hivemq.com -p 1883 -t "shoedryer/esp32-01/cmd" -m "START 60"
mosquitto_pub -h broker.hivemq.com -p 1883 -t "shoedryer/esp32-01/cmd" -m "STOP"

# 4) simulate LWT offline
mosquitto_pub -h broker.hivemq.com -p 1883 -t "shoedryer/esp32-01/status" -m "offline" -r -q 1
```

Then watch the dashboard — `START` highlights RUNNING, `STOP` returns to IDLE with "Stopped by hand".

### Sanity checklist
- [ ] Badge goes **Live** after deploy (retained status).
- [ ] Chart draws immediately (simulator) and grows every 5 s.
- [ ] START (90) → toast "Start sent · 90 min", slab flips to **Drying**, aurora goes cyan/blue.
- [ ] STOP (hold 0.9 s) → toast "Stop sent", slab back to slate / "Standing by".
- [ ] Toggle theme + accent in the sheet — reload keeps them (`localStorage`).
- [ ] Publish `offline` (above) → badge flips **Offline**, START disables with reason text.
- [ ] Narrow window < 760 px → floating tab bar appears, rail hides.

---

## 6. Theme / CSS notes
- **Page theme** (`cfg-theme`): near-black navy `#04060D`, cyan primary `#5CE1FF`. Groups are fully transparent so the app's own glassmorphism owns the look. If you'd rather keep Dashboard's group cards, restore `groupBg`/`groupOutline` and remove the `.sd` background.
- **Four app themes** live in CSS: Aurora (default), Neon Cyberpunk, Minimal Light, OLED Black — switched via the sheet, persisted. Accent colors override `--accent`/`--accent-2` on the `.sd` root.
- **Fonts:** Plus Jakarta Sans (UI) + JetBrains Mono (numbers) from Google Fonts with system fallbacks — the one external fetch allowed.
- **State colors:** RUNNING cyan/blue → DONE amber → FAULT red-orange pulsing → IDLE slate. `prefers-reduced-motion` and the sheet's Reduce-motion toggle both kill animations.
- To restyle, edit **`template.vue`**, then run `node gen.js` and re-import `flow.json`. The `ui-template` node's *Format* field is generated — don't hand-edit it in the editor, you'll lose changes on regenerate.

---

## 7. Known Phase-1 limits (by design)
- History lives in browser memory only (chart = up to 24 h, 17000 samples). Refresh clears it.
- "Last cycle" card is session-scoped.
- No notifications beyond the in-app toast + native `ui-notification`; no PWA, palette, Telegram, gamification — all queued for Phase 3.
- Digital twin, analytics (dew point/ETA/rate), session replay, heatmap, scheduler — Phase 2.

---

**Say `next` when ready for Phase 2** (digital twin · analytics · history · scheduler · device health).
