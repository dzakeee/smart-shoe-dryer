#!/usr/bin/env bash
# Build the flow, back up ~/.node-red/flows.json, write the live flow and
# restart the real Node-RED (port 1880, broker 127.0.0.1:1883).
set -e
ROOT="C:/Users/Dzaky/Documents/Smart Shoe Dryer/smart-shoe-dryer"
LIVE="C:/Users/Dzaky/.node-red"
cd "$ROOT/source"
node build-template.js
node gen.js
cp "$LIVE/flows.json" "$LIVE/flows.json.bak-$(date +%Y%m%d-%H%M%S)"
node -e '
const fs = require("fs");
const root = process.argv[1], live = process.argv[2];
const built = JSON.parse(fs.readFileSync(root + "/flow/flow.json", "utf8")).nodes;
const old = JSON.parse(fs.readFileSync(live + "/flows.json", "utf8"));
const keep = old.filter(n => n && n.type === "global-config");
for (const n of built) {
  if (n.id === "cfg-mqtt") { n.port = "1883"; n.clientid = "node-red-shoedryer"; }
  if (n.id === "cfg-page") { n.path = "/chamber"; }
}
fs.writeFileSync(live + "/flows.json", JSON.stringify(built.concat(keep), null, 4));
console.log("live flows.json:", built.length + keep.length, "nodes, kept global-config:", keep.length);
' "$ROOT" "$LIVE"
powershell -NoProfile -Command "Get-NetTCPConnection -LocalPort 1880 -State Listen -ErrorAction SilentlyContinue | ForEach-Object { Stop-Process -Id \$_.OwningProcess -Force }; exit 0"
sleep 2
powershell -NoProfile -Command "Start-Process -FilePath 'C:\Users\Dzaky\AppData\Local\hermes\node\node-red.cmd' -WorkingDirectory 'C:\Users\Dzaky' -WindowStyle Minimized"
for i in $(seq 1 45); do
  code=$(curl -s -o /dev/null -w "%{http_code}" http://127.0.0.1:1880/ui/chamber || true)
  [ "$code" = "200" ] && break
  sleep 2
done
echo "live /ui/chamber HTTP $code"
cd "$ROOT" && node tools/selftest.js 2>&1 | tail -2
