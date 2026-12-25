# Smart Shoe Dryer — portable package

Everything needed to run the dashboard on another machine: **one import file**, the editable source
it was generated from, and a 47-check self-test.

## Quick start (5 minutes)

1. **Check the palette.** Node-RED ≥ 3.1 with `@flowfuse/node-red-dashboard` ≥ 1.11.
   ```bash
   cd ~/.node-red && npm install @flowfuse/node-red-dashboard   # only if missing
   ```
2. **Back up your flows** (`flows.json`), then import **`flow/flow.json`**
   (editor → menu → Import → select file → *new flow* → Import → Deploy).
   ｜ Do **not** import `reference/phase1` or `reference/phase2` — same node ids, you'd get duplicates.
3. Open **http://localhost:1880/ui/chamber**.
4. Prove it still works: `node tools/selftest.js` → must end with `ALL CHECKS PASSED (47 passed)`.

That's it — the flow is standalone. 28 nodes, nothing else required.

## Using the AI prompt

`AI-PROMPT.txt` is written to be pasted whole into an AI agent that has shell access on the target
laptop. It includes recon, backup-before-import, live verification (dashboard, PWA endpoints, MQTT
round trip, command path, rate limit), the configurable bits (broker, prefix, Telegram env vars),
the rebuild loop for UI edits, a pitfall list, and a definition-of-done table it must fill in.

Give it the folder path and say: *"Follow AI-PROMPT.txt completely. Work until every line of the
definition of done is green, and report the results table."*

## What you're importing

```
mqtt telemetry / state / status ─┐
inject sim 5s ───────────────────┼→ fn-read → sw-routeA ─(has ui)──────→ ui-template
inject seed online @deploy ──────┘             └─(no ui)→ sw-routeN ─(notify)→ fn-notify → Telegram
                                                            └─(else)──────→ out-cmd → /cmd

ui-template (start/stop/schedule) → fn-cmd → sw-routeB ─(ack)→ ui-notification
                                                   └─(mqtt)──→ out-cmd

inject 60s → fn-sched → sw-routeC ─(ui)→ ui-template
                          └─(mqtt)──→ out-cmd

GET /sd/:asset → fn-asset → http response   (manifest.webmanifest · sw.js · icon-192/512.png)
```

Two switches, not one, because a Node-RED `switch` node tests **one property per node** — that's what
keeps `notify` objects off the `/cmd` topic.

## Configure

| What | Where | Default |
|---|---|---|
| Broker | `mqtt-broker` config node (`cfg-mqtt`) | `broker.hivemq.com:1883` |
| Topic prefix | `const PREFIX` in `fn-read`, `fn-cmd`, `fn-sched` (**all three**) | `shoedryer/esp32-01` |
| Telegram | env vars `SD_TELEGRAM_TOKEN`, `SD_TELEGRAM_CHAT`, set **before** Node-RED starts | unset → disabled |
| Energy estimate | dashboard → settings sheet | 45 W, 0.15 /kWh |

Windows Telegram setup (then restart Node-RED):
```powershell
setx SD_TELEGRAM_TOKEN "123456:ABC..."
setx SD_TELEGRAM_CHAT "-1001234567890"
```

## Test commands

Replace host/port/prefix if you changed them.

```bash
# online + a running state
mosquitto_pub -h broker.hivemq.com -p 1883 -t "shoedryer/esp32-01/status" -m "online" -r -q 1
mosquitto_pub -h broker.hivemq.com -p 1883 -t "shoedryer/esp32-01/state" -m '{"state":"RUNNING","fan":1,"duration_min":60,"remain_s":3600,"reason":"boot"}' -r -q 1

# live telemetry (one packet; the flow reacts within a second)
mosquitto_pub -h broker.hivemq.com -p 1883 -t "shoedryer/esp32-01/telemetry" -m '{"t":26.4,"h":71.0,"fan":1,"state":"RUNNING","duration_min":60,"remain_s":3595,"rssi":-61,"uptime_s":2410}' -q 1

# finish → toast + mission log + history row + calendar cell + badge progress (+ Telegram if set)
mosquitto_pub -h broker.hivemq.com -p 1883 -t "shoedryer/esp32-01/state" -m '{"state":"DONE","fan":0,"duration_min":90,"remain_s":0,"reason":"dry"}' -r -q 1

# fault → warning toast + notification + log entry
mosquitto_pub -h broker.hivemq.com -p 1883 -t "shoedryer/esp32-01/state" -m '{"state":"FAULT","fan":0,"duration_min":90,"remain_s":0,"reason":"over_temp"}' -r -q 1

# device offline → scheduled slots warn instead of firing
mosquitto_pub -h broker.hivemq.com -p 1883 -t "shoedryer/esp32-01/status" -m "offline" -r -q 1

# watch what the dashboard sends back
mosquitto_sub -h broker.hivemq.com -p 1883 -t "shoedryer/esp32-01/cmd" -v
```

PWA assets:
```bash
curl -s -D - http://localhost:1880/sd/manifest.webmanifest
curl -s -D - http://localhost:1880/sd/sw.js      # needs: service-worker-allowed: /
curl -s -o icon192.png -w "%{http_code} %{content_type}\n" http://localhost:1880/sd/icon-192.png
```

## 60-second smoke checklist

- [ ] Dashboard loads dark, no `NaN` / `undefined`, console clean
- [ ] hero / twin / history / health all render
- [ ] `Ctrl/Cmd+K` palette, `?` shortcuts, `Esc` closes
- [ ] Start 60 → `START 60` on `/cmd`; Stop → `STOP`
- [ ] 7 rapid commands → "Rate limited — 6 commands per minute"
- [ ] `?guest=1` → guest chip, greyed deck, commands refused
- [ ] CSV downloads with a header row; PNG is a 1200×630 report
- [ ] `/sd/*` endpoints all 200; Chrome offers Install

## Editing the UI

`flow.json` embeds a 135 KB Vue SFC. **Don't hand-edit it, and don't edit `template.vue` directly** —
it's generated:

```bash
cd source
# edit template.part1.html / template.part2.html / template.part3.js / *.css
node build-template.js     # → template.vue
node gen.js                # → ../flow/flow.json
node ../tools/selftest.js  # must stay 47/47
# re-import flow/flow.json (or just replace the template node's format field) and deploy
```

```bash
node make-icons.js         # only if you want different app icons → icons.json
```

## Honest limits

- **No authentication ships.** Guest mode (`?guest=1`) is a UI affordance; anyone can strip the
  param. The 6-commands/minute limit only covers commands that pass through Node-RED — raw MQTT
  publishes bypass it. Real access control belongs in a reverse proxy or `ui.middleware` in
  `settings.js`.
- **Telegram is one-way** (Node-RED → chat). No command ingestion.
- **The service worker caches no sensor data.** It only serves a dark "console offline" page when
  Node-RED is unreachable, so the dashboard never shows stale numbers as if they were live.
- **Energy and cost are estimates** from fan hours × a wattage you supply. The ESP32 reports no
  power, so nothing is metered.
- **Sessions live in flow context**, which is in-memory unless you enable
  `contextStorage: { default: { module: 'localfilesystem' } }` in `settings.js`.
- **The scheduler only runs while Node-RED is up.** Missed slots are not replayed.
- **Badges and the mission log are per-browser** (`localStorage`), not per-account.
- **Calendar cells use UTC dates**, so a late-night local run can land on the previous day.

## Layout

```
smart-shoe-dryer/
├─ AI-PROMPT.txt          paste this into the AI on the target machine
├─ START-HERE.md          this file
├─ flow/flow.json         ← the only file you need to import
├─ source/                fragments, CSS, generators, icons, assembled template.vue
├─ tools/selftest.js      47 dependency-free checks
└─ reference/             phase 1 + 2 flows, for history only — don't import
```