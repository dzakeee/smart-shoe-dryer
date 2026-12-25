#!/usr/bin/env bash
# Build the flow and push it to the throwaway sandbox Node-RED
# (port 1891, own mosquitto on 1884, clientid sandbox-shoedryer).
# The real instance in ~/.node-red is never touched.
set -e
ROOT="C:/Users/Dzaky/Documents/Smart Shoe Dryer/smart-shoe-dryer"
SB="C:/Users/Dzaky/AppData/Local/Temp/d2clean"
cd "$ROOT/source"
node build-template.js
node gen.js
node -e '
const fs = require("fs");
const d = JSON.parse(fs.readFileSync(process.argv[1] + "/flow/flow.json", "utf8"));
for (const n of d.nodes) {
  if (n.id === "cfg-mqtt") { n.port = "1884"; n.clientid = "sandbox-shoedryer"; }
  if (n.id === "cfg-page") { n.path = "/chamber"; }
}
fs.writeFileSync(process.argv[2] + "/flows.json", JSON.stringify(d.nodes, null, 4));
console.log("sandbox flows.json:", d.nodes.length, "nodes");
' "$ROOT" "$SB"

# throwaway broker
if ! netstat -ano | grep -q ':1884 .*LISTENING'; then
  printf 'listener 1884 127.0.0.1\nallow_anonymous true\npersistence false\n' > "$SB/mosq-test.conf"
  (nohup "/c/Program Files/mosquitto/mosquitto.exe" -c "$(cygpath -w "$SB/mosq-test.conf")" > "$SB/mosq.log" 2>&1 &)
  sleep 2
fi

powershell -NoProfile -Command "Get-NetTCPConnection -LocalPort 1891 -State Listen -ErrorAction SilentlyContinue | ForEach-Object { Stop-Process -Id \$_.OwningProcess -Force }; exit 0"
sleep 2
cd "/tmp/d2clean"
rm -f node-red.log
(nohup node node_modules/node-red/red.js -s settings.js -u . > node-red.log 2>&1 &)
# startup can take ~60 s (palette scan) - poll instead of a fixed sleep
for i in $(seq 1 60); do
  code=$(curl -s -o /dev/null -w "%{http_code}" http://127.0.0.1:1891/ui/chamber || true)
  [ "$code" = "200" ] && break
  sleep 2
done
grep -E 'Server now|Connected to broker|\[error\]' node-red.log | head -4
curl -s -o /dev/null -w "sandbox /ui/chamber HTTP %{http_code}\n" http://127.0.0.1:1891/ui/chamber