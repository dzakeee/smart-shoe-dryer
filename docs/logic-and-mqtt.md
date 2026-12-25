# Logika Kontrol & Kontrak MQTT — Smart Shoe Dryer
_Dokumen kerja internal (bukan bagian template proposal). Versi: setelah opsi C dipilih._

## 1. Strategi kontrol: hybrid timer + humidity early-stop

Kipas ON saat siklus dimulai. Siklus berhenti karena empat sebab, dicek berurutan:

| # | Kondisi | Hasil | Alasan di log (`reason`) |
|---|---|---|---|
| 1 | Suhu > 45 °C | stop + status FAULT | `over_temp` |
| 2 | Waktu berjalan ≥ durasi pilihan | stop normal | `timer` |
| 3 | Setelah ≥ 15 menit, RH ≤ 45% terus-menerus 10 menit | stop lebih awal | `dry` |
| 4 | Sensor gagal baca 5× berturut-turut (selama RUNNING) | stop + FAULT | `sensor_fail` |

Aturan tambahan:
- **Hysteresis**: kalau RH naik lagi di atas 45% sebelum 10 menit tercapai, penghitung di-reset ke nol. Ini mencegah kipas "kedip" mati-nyala.
- **Guard 15 menit**: tanpa ini, sepatu yang belum basah (RH awal rendah) bikin siklus langsung berhenti di menit pertama.
- **Suhu bukan variabel kontrol.** Tanpa heater, suhu cuma ngikut suhu ruangan — jadi suhu dipakai untuk monitoring + safety cutoff, bukan untuk memutuskan kipas nyala/mati.
- **Kontrol otomatis 100% di ESP32.** Wi-Fi/MQTT/Node-RED mati → siklus tetap jalan sampai selesai, karena semua timer pakai `millis()` lokal.

## 2. Parameter (nilai awal, wajib dikalibrasi setelah prototipe jadi)

| Parameter | Nilai sekarang | Kenapa segitu |
|---|---|---|
| `RH_STOP_PCT` | 45% | RH kabinet tertutup mulai dari ~70-85% saat sepatu basah; 45% ≈ udara sudah cukup kering |
| `RH_CONFIRM_MS` | 10 menit | cukup lama biar bukan cuma fluktuasi |
| `MIN_RUN_MS` | 15 menit | waktu minimum pengeringan sebelum boleh auto-stop |
| `TEMP_CUTOFF_C` | 45 °C | pengaman; gak akan kena tanpa heater |
| `DHT_FAIL_LIMIT` | 5 pembacaan | ~15 detik tanpa data valid |
| `DEFAULT_DURATION_MIN` | 90 menit | disimpan di NVS (`Preferences`), tahan mati listrik |
| Durasi pilihan | 60 / 90 / 120 menit | sesuai kapasitas adaptor dan jenis sepatu |

Angka-angka ini **belum diuji** di prototipe. Cara kalibrasi: jalankan `START 120` dengan sepatu basah asli, catat RH tiap 5 menit dari serial, lihat kapan RH stabil. Kalau RH berhenti turun di ~55%, berarti 45% terlalu ketat dan harus dinaikkan.

## 3. State machine

```
        (boot)                (START / tombol)
          |                          |
          v                          v
      [ IDLE ] ----------------> [ RUNNING ] --(timer habis)--> [ DONE ]
          ^                          |                            |
          |                     (dry / over_temp /               | (START)
          |                      sensor_fail)                    |
          |                          v                          |
          +------ (STOP / ack) -- [ FAULT ] <-------------------+
```

| State | Kipas | LED GPIO2 | Arti |
|---|---|---|---|
| IDLE | OFF | mati | siap, gak ada siklus |
| RUNNING | ON | nyala tetap | sedang mengeringkan |
| DONE | OFF | kedip lambat (0.5 s) | selesai normal |
| FAULT | OFF | kedip cepat (0.15 s) | butuh perhatian (sensor/suhu) |

Tombol manual (GPIO27): tekan sebentar saat IDLE/DONE → START; saat RUNNING → STOP; saat FAULT → acknowledge ke IDLE.

## 4. Kontrak MQTT

Prefix topik: `shoedryer/<unit>/` (hardware: `shoedryer/esp32-01`, Wokwi: `shoedryer/wokwi/esp32-01`).

| Topic | Retain | QoS | Arah | Payload |
|---|---|---|---|---|
| `<prefix>/telemetry` | tidak | 0 | ESP32 → broker | JSON, tiap 5 detik |
| `<prefix>/state` | ya | 0 | ESP32 → broker | JSON, saat state berubah |
| `<prefix>/status` | ya | 0 | ESP32 → broker (LWT) | `online` / `offline` |
| `<prefix>/cmd` | tidak | 0 | dashboard → ESP32 | teks perintah |

`telemetry`:
```json
{"t":31.4,"h":67.5,"fan":1,"state":"RUNNING","duration_min":90,"remain_s":3540,"start_hint":1,"rssi":-58,"uptime_s":120}
```
`state` (retained):
```json
{"state":"RUNNING","fan":1,"duration_min":90,"remain_s":3540,"reason":"-"}
```

`cmd` menerima teks: `START`, `STOP`, `START <menit>`, `DUR:<menit>`.
`DUR:<menit>` **hanya mengganti durasi** (tanpa menyalakan kipas) — dipakai dropdown dashboard.
Kontrol manual saat alat di meja: `RAW` (cetak 5 byte mentah sensor) dan `SWAP:0/1` (tukar T/RH).
Catatan: perintah yang sama juga bisa diketik di Serial Monitor (USB), jadi demo tetap bisa jalan tanpa jaringan.

## 5. Mapping ke Node-RED Dashboard 2.0

| Widget | Input dari | Setting |
|---|---|---|
| `ui_gauge` (temperature) | `telemetry.t` | range 0–60 °C |
| `ui_gauge` (humidity) | `telemetry.h` | range 0–100 % |
| `ui_text` (status) | `telemetry.state` + `remain_s` | ubah ke "sisa 54:12" pakai function node |
| `ui_text` / `ui_led` (fan) | `telemetry.fan` | 1 = on |
| `ui_button` (Start) | kirim `START` ke `<prefix>/cmd` | |
| `ui_button` (Stop) | kirim `STOP` ke `<prefix>/cmd` | |
| `ui_dropdown` (durasi) | kirim `DUR:60` / `DUR:90` / `DUR:120` | opsional |
| `ui_chart` (opsional) | `telemetry.t` dan `telemetry.h` | butuh histori; cuma kalau waktu cukup |

Uji cepat tanpa Node-RED (di laptop, Mosquitto terpasang):
```bash
mosquitto_sub -h localhost -t 'shoedryer/esp32-01/#' -v
mosquitto_pub -h localhost -t 'shoedryer/esp32-01/cmd' -m 'START 60'
```

## 6. Checklist pengujian

- [x] ESP32 nyala → LED mati, state `IDLE` (diuji 10 Des 2026, firmware v3)
- [x] `START 1` → kipas nyala, `fan=1`, `state=RUNNING`, sisa waktu menghitung turun
- [x] Timer habis → `state=DONE`, alasan `timer`, kipas mati (diuji 1 menit)
- [ ] RH diturunkan di bawah 45% setelah > 15 menit → alasan `dry` (uji dengan `START 20`)
- [ ] RH naik-turun di sekitar 45% → kipas **tidak** kedip (hysteresis jalan)
- [ ] Tekan tombol saat RUNNING → STOP  ← **tombol sudah dihapus dari rangkaian**, ganti `STOP` via Serial/MQTT
- [ ] Cabut Wi-Fi router → siklus tetap selesai; setelah Wi-Fi balik, MQTT nyambung lagi sendiri
- [ ] Matikan broker → ESP32 retry tiap 5 detik, kontrol lokal tidak terganggu
- [ ] Cabut sensor → 5 gagal baca → `FAULT` alasan `sensor_fail`
- [x] Reboot saat RUNNING → state kembali IDLE (siklus tidak auto-lanjut; ini perilaku yang dipilih, bukan bug)
- [ ] Durasi tersimpan di NVS tahan reboot (diuji: `DUR:60` → setelah reset baca 60)

## 7. Hasil uji di hardware asli (10 Des 2026)

| Item | Hasil |
|---|---|
| Chip | ESP32-D0WD-V3 rev 3.1, MAC `7c:d5:44:33:0c:58`, flash 4 MB |
| Port | CP210x di COM8 |
| Upload | **harus manual download mode**: tahan BOOT → tap EN → lepas BOOT. Auto-reset board clone ini tidak menarik IO0, jadi `arduino-cli upload` gagal dengan `Wrong boot mode detected (0x17)` |
| Flash | pakai `esptool --before no-reset`, tulis per-partisi (0x1000 bootloader, 0x8000 partisi, 0xe000 boot_app0, 0x10000 app) supaya NVS tidak terhapus |
| Sensor | modul DHT22 3-pin, VCC **5 V (VIN)**, DATA GPIO4, pull-up 10k ke 3,3 V |
| Sensor quirk | frame `03 2C 00 F0` = **urutan normal** (RH 81,2 % / T 24,0 °C). Bacaan aneh di tengah proses (`125/100`, `77/25`) ternyata bukan word tertukar, melainkan akibat modul kurang daya (3,3 V) + noise rangkaian MOSFET/dioda. Dioda flyback sempat kebalik + MOSFET short → kipas muter terus walau `fan=0` |
| Swap T/RH | `SWAP:0` (default, tersimpan di NVS). Auto-swap baru aktif setelah 3x berturut-turut suhu > 45 °C |
| Siklus | `START 1` → RUNNING (56 s → 1 s) → `DONE (timer)` → fan 0, LED kedip lambat |
| NVS | durasi bertahan setelah reset (1 min tetap 1 min) |
| 12 V | **sudah diuji**: `START 1` → kipas muter saat `fan=1`, berhenti saat `fan=0` (dioda dibalik: katoda → +12 V, MOSFET diganti yang sehat) |
| MQTT | ESP32 join Wi-Fi `ILHAM` (IP 192.168.100.42) → broker Mosquitto di laptop (192.168.100.200:1883). `status=online`, telemetry 5 s, `state` retained |
| Dashboard | Node-RED Dashboard di `http://localhost:1880/ui`: gauge suhu + RH hidup, `Sisa 0:48` menghitung mundur, `Kipas: NYALA`, `State: RUNNING`. Tombol MULAI/STOP dan dropdown durasi sudah diuji sampai ESP32 (`[MQTT] ... -> START` → `[STATE] RUNNING`) |
| Flow | `node-red/flows.json` di folder proyek (salinan dari `~/.node-red/flows.json`). Flow lama yang rusak: `flows.json.bak-sebelum-fix` |
| Bug flow yang sudah dibetulin | `ui_base` tanpa `site`+`theme.themeState`, `ui_group` tanpa `width`, `ui_gauge.format` salah (`msg.payload` → `{{value}}`), `ui_dropdown.options` tanpa `type` (membuat Node-RED crash) |
| MQTT reliability | Firmware v8: `mqtt.disconnect()` tiap gagal connect + retry 10 s + log RSSI/heap. Tanpa itu socket lwIP bocor dan koneksi berikutnya ikut gagal |
