#!/usr/bin/env bash
# Seed the sandbox broker (1884) with a few cycles so every view has data.
PUB="/c/Program Files/mosquitto/mosquitto_pub.exe"
T="shoedryer/esp32-01"

pub() { "$PUB" -h 127.0.0.1 -p 1884 "$@"; }

pub -r -t "$T/status" -m "online"

cycle() { # $1 = duration min, $2 = start rh, $3 = n packets
  pub -r -t "$T/state" -m "{\"state\":\"RUNNING\",\"fan\":1,\"duration_min\":$1,\"remain_s\":$(( $1 * 60 )),\"reason\":\"boot\"}"
  i=0
  while [ $i -lt $3 ]; do
    h=$(( $2 - i * 3 ))
    rem=$(( $1 * 60 - i * 40 ))
    rssi=$(( -66 + (i % 4) * 2 ))
    pub -t "$T/telemetry" -m "{\"t\":$(( 27 + i / 4 )).$(( i % 10 )),\"h\":$h,\"fan\":1,\"state\":\"RUNNING\",\"duration_min\":$1,\"remain_s\":$rem,\"rssi\":$rssi,\"uptime_s\":$(( 3600 + i * 40 ))}"
    sleep 1.2
    i=$(( i + 1 ))
  done
  pub -r -t "$T/state" -m "{\"state\":\"DONE\",\"fan\":0,\"duration_min\":$1,\"remain_s\":0,\"reason\":\"timer\"}"
  pub -t "$T/telemetry" -m "{\"t\":29.4,\"h\":$(( $2 - $3 * 3 )),\"fan\":0,\"state\":\"DONE\",\"duration_min\":$1,\"remain_s\":0,\"rssi\":-64,\"uptime_s\":9999}"
  sleep 2
}

cycle 60 62 6
cycle 90 74 8
cycle 90 68 10

pub -r -t "$T/state" -m "{\"state\":\"IDLE\",\"fan\":0,\"duration_min\":90,\"remain_s\":0,\"reason\":\"boot\"}"
pub -t "$T/telemetry" -m "{\"t\":27.0,\"h\":63.0,\"fan\":0,\"state\":\"IDLE\",\"duration_min\":90,\"remain_s\":0,\"rssi\":-68,\"uptime_s\":12000}"
echo seeded
