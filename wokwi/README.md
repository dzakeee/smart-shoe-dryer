# Wokwi — Smart Shoe Dryer (simulasi)

Folder ini isi project simulasi yang bisa langsung dijalankan di [wokwi.com](https://wokwi.com) tanpa beli komponen.

## Cara pakai (3 menit)

1. Buka https://wokwi.com → **New Project** → pilih **ESP32** (Arduino).
2. Tab **diagram.json** → hapus semua isinya → paste isi `diagram.json` dari folder ini.
3. Tab **sketch.ino** → hapus semua → paste isi `sketch.ino` dari folder ini.
4. Tab **Library Manager** (ikon buku) → tambahkan:
   - `DHT sensor library for ESPx`
   - `PubSubClient`
   (atau paste isi `libraries.txt` di tab itu kalau versi Wokwi-nya mendukung)
5. Klik ▶ **Play**.

## Apa yang disimulasikan vs tidak

| Bagian | Di Wokwi | Di hardware asli |
|---|---|---|
| ESP32 DevKit | ✅ penuh, firmware asli | ESP32 DevKit V1 (30 pin) |
| DHT22 | ✅ nilai bisa digeser lewat slider | DHT22 asli di dalam kabinet |
| Kipas 12V + MOSFET | ⚠️ diganti **2 LED** di GPIO26 (Wokwi tidak punya part MOSFET/kkipas DC) | 2 kipas 12V via 1 kanal MOSFET |
| Adaptor + LM2596 | ❌ tidak digambar (simulasi pakai power dari board) | 12V 2A + LM2596 → 5V |
| Wi-Fi + MQTT | ✅ lewat gateway Wokwi, broker publik `test.mosquitto.org` | Mosquitto lokal |

Jadi yang divalidasi di Wokwi = **logika kontrol + urutan state + MQTT**, bukan arus/thermal.

## Cara ngetes logikanya

Buka **Serial Monitor** di Wokwi, lalu ketik (Enter di akhir baris):

```
START            -> mulai dengan durasi tersimpan (default 90 menit)
START 1          -> mulai 1 menit (biar cepat keliatan selesai)
DUR:60           -> ganti durasi default jadi 60 menit
STOP             -> stop manual
```

Atau tekan tombol hijau (**START / STOP**) di diagram — sama dengan tombol fisik di GPIO27.

Yang harus keliatan:
- Serial cetak `[STATE] RUNNING (1 min)` → 2 LED nyala.
- Setelah 1 menit: `[STATE] DONE (timer)` → LED mati, LED onboard GPIO2 kedip lambat.
- Klik DHT22 → geser **humidity** ke bawah 45% dan tunggu: kalau siklus sudah jalan > 15 menit (di hardware asli), kipas berhenti lebih awal dengan alasan `dry`. Di simulasi pakai `START 20` + geser slider biar bisa keliatan tanpa nunggu lama (guard 15 menit tetap berlaku).

## MQTT

Topic (prefix `shoedryer/wokwi/esp32-01`):

| Topic | Arah | Isi |
|---|---|---|
| `.../telemetry` | ESP32 → broker, tiap 5 detik | `{"t":30.0,"h":78.0,"fan":1,"state":"RUNNING","duration_min":1,"remain_s":52,"start_hint":1,"rssi":-60,"uptime_s":120}` |
| `.../state` | ESP32 → broker, retained | state ringkas (dipakai dashboard saat pertama dibuka) |
| `.../status` | ESP32 → broker, retained | `online` / `offline` (LWT) |
| `.../cmd` | dashboard → ESP32 | `START`, `STOP`, `START 90`, `DUR:60` |

Node-RED di laptop lu bisa subscribe ke `test.mosquitto.org:1883` (host: `test.mosquitto.org`) untuk lihat data dari simulasi ini secara real-time. Broker ini publik — jangan kirim data sensitif, dan prefix topiknya sudah dibikin unik biar gak tabrakan.

## Catatan

- Simulator memakai board **ESP32 DevKitC V4** karena pin map-nya terverifikasi; hardware lu **DevKit V1 (30 pin)**. Nomor GPIO-nya sama (4, 26, 27, 2), cuma posisi pin di board beda.
- Sketch ini hasil salinan dari `firmware/smart_shoe_dryer/smart_shoe_dryer.ino`, cuma beda kredensial Wi-Fi/broker. Kalau firmware diubah, generate ulang sketch Wokwi-nya.
- Gua **belum bisa menjalankan simulator Wokwi-nya langsung** (butuh akun/token Wokwi CI). Yang udah diverifikasi: sketch di-compile beneran pakai arduino-cli, dan tipe part + nama pin di `diagram.json` diambil dari project publik Wokwi yang jalan (`board-esp32-devkit-c-v4`, `wokwi-dht22`, `wokwi-led`, `wokwi-resistor`, `wokwi-pushbutton`).

## Jalankan tanpa browser (headless / CI) — opsional

`diagram.json` udah lolos `wokwi-cli lint` (cuma 1 info soal tipe board, bukan error), dan `build/` udah berisi firmware `.bin` + `.elf` hasil compile arduino-cli, jadi tinggal 1 langkah:

1. Ambil token gratis di https://wokwi.com/dashboard/ci
2. Set sebagai environment variable (jangan ditulis di file project):
   ```cmd
   set WOKWI_CLI_TOKEN=isi_token_lu
   ```
3. Jalankan dari folder `wokwi/`:
   ```bash
   wokwi-cli . --timeout 60000 --serial-log-file serial.txt
   ```
   `wokwi.toml` sudah menunjuk ke `build/wokwi_build.ino.bin` + `.elf`, jadi gak perlu edit apa-apa.

Kalau `build/` mau di-regenerate setelah sketch diubah:

```bash
arduino-cli compile --fqbn esp32:esp32:esp32doit-devkit-v1 \
  --output-dir "wokwi/build" <folder-sketch>
```
