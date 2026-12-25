# Smart Shoe Dryer — ESP32 + MQTT + Node-RED Dashboard 2.0

Alat pengering sepatu dengan **kontrol lokal 100% di ESP32**: timer 60/90/120 menit,
humidity early-stop, safety cutoff suhu, dan dashboard web dark-glass yang live.

## Arsitektur

```
DHT22 (GPIO4) ─┐
               ├─ ESP32 (DOIT DEVKIT V1) ── Wi-Fi ──> Mosquitto (:1883) ──> Node-RED (:1880) ──> Dashboard /ui/chamber
MOSFET (GPIO26)┘     │                                        ▲
   └─ Kipas 12 V     └── kontrol lokal (millis) ──────────────┘  cmd: START / STOP / DUR:<menit>
```

- **Siklus tetap jalan tanpa Wi-Fi/MQTT** — timer dan safety ada di firmware, bukan di server.
- Broker, flow, dan dashboard semuanya **lokal** (tanpa cloud, tanpa TLS) untuk kebutuhan demo/riset.
- ESP32 dapat **5 V via LM2596** dari adaptor 12 V; kipas 12 V lewat MOSFET, **ground common**.

## Fitur

| Fitur | Detail |
|---|---|
| Sensor | DHT22, telemetri tiap ~5 s: suhu, RH, state, sisa waktu, RSSI, uptime |
| Kontrol | Timer 60/90/120 menit disimpan di NVS (tahan mati listrik) |
| Auto-stop | RH ≤ 45 % selama 10 menit (setelah minimal 15 menit berjalan) |
| Safety | Cutoff suhu ≥ 45 °C; sensor gagal 5× → FAULT |
| Dashboard | Node-RED Dashboard 2.0, dark-glass bento, responsif 360–1920 px, PWA |
| Notifikasi | Jalur Telegram opsional (env `SD_TELEGRAM_TOKEN`, `SD_TELEGRAM_CHAT`) |
| Test | `node tools/selftest.js` → 53 check |

## MQTT

Prefix `shoedryer/esp32-01`:

| Topik | Arah | Isi |
|---|---|---|
| `telemetry` | ESP32 → broker | `{"t":27.4,"h":78.1,"fan":1,"state":"RUNNING","duration_min":90,"remain_s":5398,"rssi":-47,"uptime_s":795}` |
| `state` | ESP32 → broker (retained) | state mesin: IDLE / RUNNING / DONE / FAULT |
| `status` | ESP32 → broker (retained LWT) | `online` / `offline` |
| `cmd` | dashboard → ESP32 | `START`, `STOP`, `START 90`, `DUR:90`, `RAW`, `SWAP:0|1` |

## Hardware

| Bagian | Pin / catatan |
|---|---|
| DHT22 DATA | GPIO4 (+ pull-up 10 k ke 3V3) |
| MOSFET gate | GPIO26 via 220 Ω (+ pull-down 10 k) |
| Fan 12 V | MOSFET drain, dioda flyback 1N4001 |
| Daya | 12 V adaptor (atau USB-C PD trigger) → LM2596 → 5 V ESP32 |

Skema & wiring ada di `diagrams/` dan `docs/wiring-*.png`.

## Menjalankan

1. Flash `firmware/smart_shoe_dryer/smart_shoe_dryer.ino` (butuh `secrets.h` sendiri: SSID, password, IP broker).
2. Mosquitto jalan di `:1883` (Windows service).
3. Node-RED: import `smart-shoe-dryer/flow/flow.json`, lalu buka `http://localhost:1880/ui/chamber`.
4. Manual start dashboard: `node-red\jalankan-node-red.bat`.

## Catatan jujur

- Kipas **ON/OFF penuh**, belum PWM.
- Auto-stop RH 45 % belum pernah ke-trigger di chamber tertutup (RH ruang 78–79 %) — secara fisika
  uap air sepatu terjebak; butuh ventilasi masuk/keluar atau stop relatif.
- Notifikasi Telegram hanya satu arah.

## Struktur

```
firmware/       ESP32 firmware (v3)
smart-shoe-dryer/   flow Node-RED + source template + selftest
node-red/       launcher & konfigurasi live
docs/           runbook, logika MQTT, wiring, screenshot
diagrams/       blok, konsep, skematik, pictorial
tools/          mqtt-watch.bat, selftest, deploy
```

> Proyek kuliah/portofolio. Bukan produk komersial; jangan pakai untuk mengeringkan barang
> yang tidak tahan panas.
