# Runbook Demo — Smart Shoe Dryer

Dokumen ini buat jalanin alat **tanpa bantuan siapa pun**. Ikut urutan di bawah.

---

## 0. Gambaran: siapa ngomong sama siapa

```
ESP32 ──Wi-Fi──> Mosquitto (broker MQTT, di laptop) ──> Node-RED ──> Dashboard di browser
   ▲                                                                    │
   └──────────────────── perintah START/STOP/DUR ─────────────────────┘
```

- **ESP32** = alat fisik (kipas, sensor, MOSFET). Disuplai **USB**.
- **Mosquitto** = broker. Sudah terpasang sebagai **Windows Service** → nyala otomatis saat Windows nyala.
- **Node-RED** = dashboard. **Harus dinyalakan manual** (tidak otomatis).
- **Browser** = cuma buat lihat. Bukan bagian dari alat.

Artinya: kalau Mosquitto mati, alat tetap jalan (kipas tetap muter sesuai timer) — cuma dashboard kosong. Itu memang desainnya: **kontrol lokal 100% di ESP32**.

---

## 1. Apakah perlu buka Arduino IDE?

**TIDAK.** Arduino IDE / arduino-cli hanya dipakai kalau mau **ganti isi firmware** (upload ulang). Buat jalanin alat + dashboard, yang dibutuhkan cuma:

1. ESP32 colok USB
2. Mosquitto nyala (otomatis)
3. Node-RED nyala (manual, pakai `jalankan-node-red.bat`)

Kalau alatnya udah pernah diflash dan nggak ada kode yang diubah, lu **nggak akan pernah buka Arduino IDE lagi**.

Kapan perlu flash ulang:
- Ganti nama Wi-Fi / password / IP broker → edit `secrets.h` → flash ulang
- Kode diubah → compile → flash

---

## 2. Sebelum berangkat / sebelum demo — checklist

- [ ] Laptop: Mosquitto nyala (cek: ikon Mosquitto di system tray, atau `netstat -ano | findstr 1883` harus LISTENING)
- [ ] Node-RED siap dinyalakan (`jalankan-node-red.bat` ada di folder `node-red\`)
- [ ] ESP32 + breadboard +kipas + sensor udah dirakit
- [ ] Kabel USB data (bukan cuma charger) — penting, tanpa ini tidak ke-deteksi di laptop
- [ ] Charger USB-C PD untuk trigger 12V **atau** power bank
- [ ] Multimeter (buat cek 12V kalau ragu)
- [ ] `secrets.h` sudah sesuai jaringan yang bakal dipakai (lihat §6)

---

## 3. Urutan menyalakan (hafal ini)

1. **Colok USB ESP32 ke laptop** (atau power bank). Nunggu ~5 detik.
   - Kalau ada serial monitor: harus muncul `=== SMART SHOE DRYER v3 ===` lalu `[STATE] IDLE`.
   - LED GPIO2 mati = normal (IDLE).
2. **Colok 12V** (charger PD ke trigger). Ukur dulu +12 V ke GND pakai multimeter kalau ragu.
   - Kipas harus tetap **diam** di tahap ini. Kalau langsung muter → ada jalur bocor (dioda/MOSFET).
3. **Nyalakan Node-RED**: klik dua kali `node-red\jalankan-node-red.bat`. Tunggu ~25 detik sampai browser kebuka sendiri.
4. Buka `http://localhost:1880/ui/chamber` → dashboard baru (Dashboard 2.0).
   - Kalau halaman lama masih kebuka di `/ui`, ganti ke `/ui/chamber` lalu refresh.
5. **Mulai demo**: klik **Start drying** (pakai preset 60/90/120 min atau chip durasi di control deck).

> **Penting:** kalau Node-RED di-restart atau flow di-deploy ulang, **refresh halaman dashboard (F5)**. Socket halaman lama ikut mati dan tombol jadi nggak responsif.

---

## 4. Cara pakai dashboard (`/ui/chamber`)

Dua rail tombol di sisi kiri: **Chamber** (kontrol + telemetri), **Twin** (potongan melintang alat), **History** (sesi yang sudah lewat), **Health** (broker, RSSI, uptime, firmware), **Theme** (ganti tema/aksen).

| Kontrol | Fungsi |
|---|---|
| Tile `CHAMBER` | suhu + RH realtime (tiap 5 detik) |
| Tile `STATE` | IDLE / RUNNING / DONE / FAULT + alasan stop (`timer`, `dry`, `over_temp`, …) |
| Tile `SISA` | hitung mundur sisa waktu |
| Tile `FAN` | On / Off |
| Chip `60 / 90 / 120 min` atau preset Canvas/Sneakers/Boots | **milih durasi** (nggak langsung nyala) |
| Tombol **Start drying** | kirim `START <menit>` ke topik `cmd` |
| Tombol **Stop** (tahan / HOLD) | kirim `STOP` |
| Panel log | riwayat perintah + kejadian (DONE/FAULT/offline) |

Kalau status device `offline`, control deck terkunci (tombol disabled) — itu memang disengaja: perintah cuma boleh jalan saat status retained `online`.

LED di board: mati = IDLE, nyala terus = RUNNING, kedip lambat = DONE, kedip cepat = FAULT.

---

## 5. Kalau ada yang macet (urut dari paling sering)

| Gejala | Cek ini |
|---|---|
| Dashboard kosong / tombol nggak ngerespons | **Refresh halaman (F5)**. Kalau tetap: Node-RED mati → jalankan ulang `.bat` |
| Gauge nunjuk 0 terus | ESP32 nggak kirim data → cek colokan USB, cek log serial. Kalau `status=TIMEOUT` → cek kabel sensor (VCC harus 5V, bukan 3.3V) |
| Kipas nggak muter padahal `fan=1` | Ukur +12V di rail. Kalau 0 → charger PD/trigger belum nyala. Kalau 12V ada → cek kaki MOSFET (G-D-S) dan dioda (garis ke +12V) |
| `MQTT connect gagal rc=-2` | ESP32 gagal nyambung ke broker. Cek IP laptop masih sama, cek firewall 1883, cek Wi-Fi ESP32. Tunggu ≤10 detik, dia retry sendiri |
| Alat nggak联网 sama sekali | `secrets.h` belum diisi / Wi-Fi salah. Alat tetap jalan via timer, cuma tanpa dashboard |
| Laptop ketiduran | Set power option: jangan sleep saat demo. Node-RED & Mosquitto ikut mati kalau laptop sleep |

---

## 6. Ganti jaringan Wi-Fi (kosan → kampus)

ESP32 cuma bisa **2,4 GHz WPA/WPA2-PSK**. Wi-Fi kampus biasanya **WPA2-Enterprise (802.1X)** → **ESP32 nggak bisa ikut**. Jadi untuk demo di kampus pakai salah satu:

### Opsi A — Hotspot laptop (dipakai sekarang)

Sudah aktif: **SSID `ALBARTS 0085`**, password disamarkan di repo (lihat `firmware/smart_shoe_dryer/secrets.h`), IP laptop `192.168.137.1`.
`secrets.h` sudah disetel ke nilai itu, jadi laptop boleh pindah Wi-Fi apa pun tanpa mengubah firmware.

**Sudah diverifikasi (10 Des):** ESP32 join hotspot dapat IP `192.168.137.208`, RSSI −29,
`[MQTT] connected` ke `192.168.137.1:1883`, telemetry masuk. Dashboard kebuka dari laptop
(`localhost:1880/ui/chamber`) maupun dari perangkat lain di hotspot (`192.168.137.1:1880/ui/chamber`) — dua-duanya HTTP 200.
Rule firewall `LocalSubnet` ternyata sudah mencakup subnet hotspot, jadi `setup-firewall.bat` **tidak wajib** dijalankan.

- Aktifkan: Settings → Network & internet → **Mobile hotspot** → toggle ON
- Cek jalan: `ipconfig` → adapter `Local Area Connection* X` harus punya **192.168.137.1**
- Dashboard dari laptop: `http://localhost:1880/ui/chamber`
- Dashboard dari perangkat lain di hotspot: `http://192.168.137.1:1880/ui/chamber`
- Batas perangkat: **8**. Yang perlu connect cuma 2: ESP32 + 1 layar buat dashboard
- Power saving: kalau aktif, hotspot mati sendiri saat tak ada perangkat. Kalau demo mau aman, matikan toggle "Power saving"
- Firewall: rule `Mosquitto MQTT 1883` + `Node-RED Dashboard 1880` — jalankan `node-red\setup-firewall.bat` **klik kanan → Run as administrator** kalau port keblok

### Opsi B — Hotspot HP

1. Aktifkan hotspot di HP, catat SSID/password
2. Cek IP laptop di jaringan itu: `ipconfig` → IPv4 adapter Wi-Fi
3. Isi `MQTT_HOST` dengan IP itu, SSID/password sesuai HP
4. Compile + flash ulang

> **Aturan emas:** `MQTT_HOST` = IP **laptop** di jaringan yang dipakai ESP32. Kalau laptop ganti jaringan, IP ganti → ESP32 harus disetel ulang.

---

## 7. Alternatif tanpa dashboard (darurat)

Buka Serial Monitor 115200, ketik:

```
START          mulai pakai durasi tersimpan
START 1        mulai 1 menit (buat demo cepat)
DUR:60         ganti durasi saja
STOP           stop manual
RAW            cetak 5 byte mentah sensor
SWAP:0/1       tukar kata suhu/RH (jarang perlu)
```

Ini jalan walau Wi-Fi/MQTT mati total.

---

## 8. Cara flash ulang (kalau perlu)

Board ini **auto-reset-nya nggak jalan** (IO0 nggak ditarik), jadi harus manual:

1. Tahan **BOOT**
2. Tekan-lepas **EN/RST**
3. Lepas **BOOT**
4. Flash:
   ```
   arduino-cli compile --fqbn esp32:esp32:esp32doit-devkit-v1 --output-dir build "firmware/smart_shoe_dryer"
   esptool --chip esp32 --port COM8 --baud 115200 --before no-reset --after hard-reset write-flash -z ^
     0x1000 build/smart_shoe_dryer.ino.bootloader.bin ^
     0x8000 build/smart_shoe_dryer.ino.partitions.bin ^
     0xe000 "C:\Users\Dzaky\AppData\Local\Arduino15\packages\esp32\hardware\esp32\3.3.12\tools\partitions\boot_app0.bin" ^
     0x10000 build/smart_shoe_dryer.ino.bin
   ```
5. Buka Serial Monitor 115200, pastikan boot log keluar.

> **Jangan** flash pakai `merged.bin` di `0x0` — itu menghapus NVS (durasi & konfigurasi tersimpan). Pakai 4 partisi seperti di atas.
> **Jangan tutup Serial Monitor sebelum selesai flash** — nutup port me-reset board dan membatalkan download mode.

---

## 9. File penting

| File | Isi |
|---|---|
| `firmware/smart_shoe_dryer/` | kode ESP32 (v8) |
| `firmware/smart_shoe_dryer/secrets.h` | Wi-Fi + IP broker + topic prefix |
| `node-red/flows.json` | flow dashboard (salinan; yang dipakai Node-RED ada di `C:\Users\Dzaky\.node-red\`) |
| `node-red/jalankan-node-red.bat` | launcher Node-RED + buka dashboard |
| `benchtwin/smart-shoe-dryer_final.btw` | rangkaian untuk disimulasikan |
| `docs/wiring-guide-breadboard.md` | wiring + 3 jebakan hardware |
| `docs/logic-and-mqtt.md` | logika kontrol, kontrak MQTT, hasil uji |