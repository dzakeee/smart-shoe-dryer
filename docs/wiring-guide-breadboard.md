# Panduan Wiring Smart Shoe Dryer — Breadboard (v3, sudah diuji di hardware)

**Target:** ESP32 DevKit V1 (30 pin) + modul DHT22 3-pin + MOSFET IRLZ44N + 2 kipas 12V
**Status:** skema ini yang dipakai. Nomor pin & polaritas di bawah sudah diverifikasi dari
netlist BenchTwin `benchtwin/smart-shoe-dryer_final.btw` dan diuji di board asli.

---

## 1. Komponen

| Komponen | Jumlah | Catatan |
|---|---|---|
| ESP32 DevKit V1 (30 pin) | 1 | Disuplai **USB**, bukan dari 12V |
| Modul DHT22 3-pin | 1 | **Butuh 5 V** (lihat §4.1) |
| MOSFET logic-level IRLZ44N | 1 | Pin **G-D-S**, jangan IRF520 (bukan logic-level) |
| Kipas DC 12V | 2 | Paralel, satu kanal MOSFET |
| Resistor 220 Ω | 1 | Seri gate |
| Resistor 10 kΩ | 2 | Pull-down gate + pull-up DATA |
| Dioda 1N4001/1N4007 | 1 | Flyback, wajib |
| USB-C PD trigger 12 V (PS1) | 1 | Pengganti adaptor 12V |
| Breadboard + jumper | 1 set | — |

**Tidak ada tombol fisik.** Kontrol lewat Serial Monitor atau dashboard MQTT.

---

## 2. Peta pin (sesuai firmware v3)

```
GPIO4  → DHT22 DATA (out)
GPIO26 → gate MOSFET lewat R 220 Ω
GPIO2  → LED biru bawaan board (tanpa wiring)
3V3    → pull-up 10 kΩ DHT22
5V/VIN → VCC modul DHT22
GND    → ground bersama
EN     → TIDAK disambung ke apa pun
```

---

## 3. Daftar sambungan final (7 net)

| Net | Dari | Ke |
|---|---|---|
| **3V3** | ESP32 3V3 | R3 10 kΩ (kaki 1) |
| **5V** | ESP32 VIN | DHT22 VCC |
| **DATA** | ESP32 GPIO4 | DHT22 DATA + R3 10 kΩ (kaki 2) |
| **GATE** | ESP32 GPIO26 → R1 220 Ω | MOSFET Gate |
| **GATE↔GND** | MOSFET Gate | R2 10 kΩ → GND |
| **DRAIN** | MOSFET Drain | Kipas1 (−) · Kipas2 (−) · D1 **anoda** |
| **+12V** | PS1 OUT+ | Kipas1 (+) · Kipas2 (+) · D1 **katoda** |
| **GND** | PS1 OUT− · ESP32 GND · DHT GND · MOSFET Source · R2 | satu rail |

```
            +12V ──┬──────────────┬──────────┐
                   │              │          │
              Kipas1(+)      Kipas2(+)   D1 katoda (garis)
                   │              │          │
              Kipas1(−)      Kipas2(−)   D1 anoda
                   └──────┬───────┘          │
                          │                  │
                    MOSFET Drain ────────────┘
                          │
                     MOSFET Source ── GND

GPIO26 ── R1 220Ω ──┬── MOSFET Gate
                    └── R2 10k ── GND

DHT22: VCC → VIN (5V) │ DATA → GPIO4 │ GND → GND
       R3 10k: 3V3 ↔ DATA  (pull-up ke 3,3 V, bukan ke 5 V)
```

---

## 4. Tiga jebakan yang sudah ketemu di alat asli

### 4.1 Modul DHT22 3-pin butuh 5 V, bukan 3,3 V
Modul PCB murah pakai regulator LDO + level shifter di dalamnya. Dikasih 3,3 V, rail
internalnya cuma ~1,7 V dan sensor tidak menjawab (`status=TIMEOUT` di firmware).
**VCC modul → VIN (5 V).** Pull-up DATA tetap ke 3,3 V supaya GPIO4 aman.

### 4.2 Jangan sambung pin EN ke 3V3
EN sudah punya pull-up 10 kΩ di board. Kalau di-strap langsung ke 3V3, rangkaian auto-reset
tidak bisa menarik EN ke GND — tombol RST mati, dan upload biasa gagal
(`Wrong boot mode detected (0x17)`). Biarkan pin EN kosong.

### 4.3 Modul DHT22 ini membaca **normal** (bukan tertukar)
Byte mentah yang terbaca di alat asli: `03 2C 00 F0` → RH 81,2 %, T 24,0 °C — **urutan standar** (RH dulu) dan checksum cocok.

Bacaan aneh yang muncul di tengah proses (`125/100`, `60/18`, `77/25`) **bukan** kata yang tertukar,
tapi akibat modul kekurangan daya (dikasih 3,3 V) dan noise dari rangkaian MOSFET/dioda yang salah.
Setelah VCC ke 5 V dan jalur drain/dioda dibetulkan, datanya bersih sendiri.

Firmware tetap menyimpan fitur `SWAP:0/1` (default **0**) sebagai pengaman kalau modul lain dipakai:
auto-swap baru aktif setelah **3x berturut-turut** suhu terbaca > 45 °C, supaya satu bacaan ngawur
tidak langsung membalik data.

---

## 5. Daya

| Sumber | Menyuplai | Jangan |
|---|---|---|
| USB laptop (COM8) | ESP32 + DHT22 (lewat VIN/3V3) | — |
| PS1 12 V (PD trigger) | kipas 1 & 2 lewat MOSFET + dioda | **jangan** ke VIN / 5V / 3V3 ESP32 |

- **Common ground wajib**: PS1 OUT− harus satu rail dengan GND ESP32, kalau tidak gate MOSFET tidak punya jalur balik.
- Ukur dulu OUT+/OUT− pakai multimeter sebelum menyambung kipas. PD trigger murah kadang default 5 V/9 V.
- Gate MOSFET punya pull-down 10 kΩ, jadi kalau USB dicabut kipas **pasti mati** (fail-safe).

---

## 6. Checklist sebelum menyalakan

- [ ] DHT22 VCC → **VIN (5 V)**, DATA → GPIO4, GND → GND
- [ ] R3 10 kΩ antara 3V3 dan DATA
- [ ] GPIO26 → R1 220 Ω → gate MOSFET
- [ ] R2 10 kΩ gate → GND
- [ ] MOSFET source → GND, drain → kipas (−)
- [ ] Kipas (+) → +12 V
- [ ] D1: anoda ke drain, katoda (garis) ke +12 V
- [ ] PS1 OUT− → rail GND yang sama dengan ESP32 GND
- [ ] **Pin EN tidak tersambung ke apa pun**
- [ ] USB terpasang, 12 V belum (uji sensor dulu)

---

## 7. Urutan menyalakan & menguji

1. USB saja (12 V belum) → buka Serial Monitor **115200**
2. Cek boot log: `[DHT] cek awal: status=NONE t=.. h=..` → harus angka wajar
3. `RAW` → cek byte mentah kalau angkanya aneh
4. Sambung 12 V (setelah diukur 12 V) → `START 1`
5. Yang harus terjadi: `[STATE] RUNNING (1 min)` → kipas nyala, LED GPIO2 nyala tetap
6. Setelah 60 detik: `[STATE] DONE (timer)` → kipas mati, LED kedip lambat

---

## 8. Troubleshooting

| Gejala | Penyebab | Solusi |
|---|---|---|
| `status=TIMEOUT`, t=h=0 | modul kurang daya / kabel DATA lepas | VCC ke VIN 5 V, cek kolom GPIO4 |
| `status=CHECKSUM` | sensor/tipe tidak cocok | firmware sudah `AUTO_DETECT`, cek panjang kabel |
| t≈62 h≈17 | kata T/RH tertukar | auto-swap v3 sudah menangani, atau `SWAP:1` |
| Upload gagal `boot mode 0x17` | pin EN di-strap ke 3V3 / auto-reset clone rusak | lepas kabel EN; masuk download mode manual (tahan BOOT → tap EN → lepas BOOT) |
| Kipas tidak nyala padahal `fan=1` | GND tidak bersama / MOSFET terbalik / 12 V belum masuk | ukur +12 V di kipas, cek G-D-S |
| Kipas nyala terus | gate floating | pastikan R2 10 kΩ terpasang |

---

## 9. Catatan untuk laporan

- Tanpa heater, suhu hanya dipakai untuk monitoring + safety cutoff 45 °C; RH yang jadi
  variabel kontrol (ambang 45 %, guard 15 menit, konfirmasi 10 menit).
- RH ruangan saat pengujian ±61 %, jadi ambang 45 % memang perlu diturunkan oleh aliran
  kipas di dalam kabinet — bagian kalibrasi ini masih harus diukur dengan sepatu basah.
- Reboot saat RUNNING kembali ke IDLE (siklus tidak auto-lanjut) — keputusan desain,
  tercatat di `docs/logic-and-mqtt.md` baris terakhir.