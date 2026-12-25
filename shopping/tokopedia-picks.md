# Kandidat Tokopedia — Smart Shoe Dryer (Bandung diutamakan)

Dicari 23 Nov 2026 lewat renderer r.jina.ai. Harga bisa berubah.

| Komponen | Kandidat | Harga | Toko / Lokasi | Link |
|---|---|---|---|---|
| ESP32 DevKit V1 30 pin | ESP32 ESP-32 Devkit V1 Board 30 Pin ESP-32S DOIT (250+ terjual, 5.0) | Rp82.000 | Fortuna Jogja / Kab. Bantul | https://www.tokopedia.com/fortunajogja/esp32-esp-32-devkit-v1-board-30-pin-esp-32s-doit-wifi-bluetooth-iot-1734527597722764384 |
| DHT22 | DHT22 AM2302 (250+ terjual, 5.0) | Rp16.500 | Rytechindo shop / **Bandung** | https://www.tokopedia.com/rytechindoshop/dht22-dht-22-humidity-temperature-sensor-suhu-dan-kelembaban-am2302 |
| DHT22 (alt) | DHT22 Sensor Suhu dan Kelembaban | Rp27.783 | IT Electro / **Bandung** | https://www.tokopedia.com/it-electro/dht22-sensor-suhu-dan-kelembaban |
| Fan 12V 80mm | Fan 8cm 80mm 12v DC (100+ terjual, 5.0) | Rp17.200 | Eazyfast Store / **Kab. Bandung** | https://www.tokopedia.com/efst/fan-8cm-80mm-12v-dc-kipas-mini-komputer-pc-cpu-case-casing-heatsink-1729603253374781615 |
| MOSFET IRLZ44N | IRLZ44N Power Mosfet Logic Level Gate Drive | Rp4.300 | Marnov / **Bandung** | https://www.tokopedia.com/marnov/irlz44n-power-mosfet-logic-level-gate-drive-arduino-microcontroller |
| MOSFET (alt) | MOSFET IRLZ44N Logic Level TO-220 (100+ terjual) | Rp5.754 | Rajacell / Bekasi | https://www.tokopedia.com/rajacell/mosfet-irlz44n-n-channel-logic-level-55v-47a-to-220-power-driver-arduino-esp32-1737359625384527812 |
| Modul MOSFET D4184 | Modul Mosfet D4184 Optocoupler Isolated (100+ terjual) | Rp16.500 | Eazyfast Store / **Kab. Bandung** | https://www.tokopedia.com/efst/d4184-mosfet-mos-driver-switch-power-module-relay-field-effect-1735692223741002927 |
| Adaptor 12V 2A | Adaptor 12V 1A / 2A CCTV (80+ terjual) | Rp18.799 | Variasiled / **Bandung** | https://www.tokopedia.com/variasiled-193/adaptor-12v-1a-adaptor-12v-2a-cctv-stb-power-supply-ac-ke-dc-1731577244248671561 |
| LM2596 | LM2596 DC-DC step-down module | Rp11.000 | Zahran Creatives / **Bandung** | https://www.tokopedia.com/zahrancreatives/lm2596-dc-dc-step-down-power-supply-module |
| LM2596 (alt + voltmeter) | LM2596 Adjustable + LED Voltmeter (100+ terjual) | Rp23.735 | IOT Store / **Bandung** | https://www.tokopedia.com/iotstore/cnc-lm2596-dc-dc-adjustable-step-down-4-40v-to-1-3-37v-led-voltmeter |
| Fuse holder 5x20 | Fuse Holder PCB 5x20mm (750+ terjual) | Rp1.500 | Eazyfast Store / **Kab. Bandung** | https://www.tokopedia.com/efst/fuse-holder-pcb-rumah-sekring-kaca-tabung-kecil-5x20-5x20mm-5-x-20-1729603240837875887 |
| Kabel jumper | PAKET LENGKAP KABEL JUMPER DUPONT 20CM | Rp34.500 | CNC Store Bandung / **Bandung** | https://www.tokopedia.com/cncstorebandung/paket-lengkap-kabel-jumper-dupont-20cm-for-breadboard |

## Estimasi keranjang

ESP32 82.000 + DHT22 16.500 + Fan 2x17.200 + IRLZ44N 4.300 + Adaptor 18.799 + LM2596 11.000 +
fuse holder 1.500 + fuse 2A ~1.000 + kabel jumper 34.500 = **Rp186.799**
Tambah MDF 40.000 + saklar ~5.000 = **~Rp232.000** (di bawah target Rp285.000)

## Yang belum dapat / perlu diputuskan

- **ESP32 DevKit V1 30 pin tidak ada penjual Bandung** di hasil pencarian (yang Bandung cuma casing akrilik & I/O shield). Opsi: ambil Fortuna Jogja Rp82.000, atau DevKitC V4 Bandung (cncstorebandung / iotstore) — tapi pin 38 dan wiring diagram kita 30 pin.
- **Saklar** belum dicari (bisa beli di toko elektronik offline Bandung bareng MDF).
- **Kabel jumper Rp34.500** terasa mahal; ada paket lebih murah di toko lain.
- Deskripsi panjang produk tidak terbaca lewat renderer (blok "Deskripsi" kosong), jadi detail seperti jumlah pin kipas (2 pin?), arus, atau varian 1A/2A adaptor **harus dikonfirmasi saat buka link**.


## Hasil verifikasi langsung di Edge (23 Nov 2026)

Dibuka satu-satu di browser asli, jadi angka di bawah ini dari halaman produk, bukan dari kartu pencarian.

| Komponen | Toko / Lokasi | Harga terverifikasi | Stok | Catatan dari halaman produk |
|---|---|---|---|---|
| ESP32 DevKit V1 30 pin | Fortuna Jogja / Kab. Bantul | **Rp57.000** (varian Micro USB) | 992 | "Jumlah Pin: 30pin (15x2)", board 52x28.5mm, driver CP2102/CH9102, support Arduino IDE |
| DHT22 AM2302 | Rytechindo / **Kota Bandung** | **Rp16.500** | 79 | Deskripsi: "Type: DHT22/AM2302", 250+ terjual, 5.0 |
| Fan 8cm 80mm 12V | Eazyfast / **Kab. Bandung** | **Rp17.200** | **sisa 6** | Badge "2 Kabel" - sesuai (bukan 4-pin PWM) |
| IRLZ44N | Marnov / **Kota Bandung** | Rp4.300/pcs **min. 10 pcs = Rp43.000** | 6948 | Ada catatan "Stock silahkan tanyakan dulu" |
| IRLZ44N (alt) | Rajacell / Bekasi | Rp5.754 | ada | min. beli 1 |
| Modul MOSFET D4184 | Eazyfast / **Kab. Bandung** | **Rp16.500** | 7 | Varian: D4184 / LR7843 / FR120N - pilih D4184 |
| LM2596 | Zahran Creatives / **Kota Bandung** | **Rp11.000** | **sisa 1** | "3A adjustable step-down module", chip LM2596S |
| Adaptor 12V | Variasiled / **Kota Bandung** | Rp18.799 = varian **1A** | 9984 | Varian **2 AMPERE** ada tombolnya, harganya beda |
| Kabel jumper Dupont 20cm | CNC Store Bandung / **Kota Bandung** | **Rp9.500** | 127 | Paket M-M + M-F + F-F, 1.091 rating |

Total terverifikasi (ESP32 57rb + DHT22 16.5rb + 2 fan 34.4rb + modul D4184 16.5rb + LM2596 11rb + fuse 1.5rb + fuse 1rb + kabel 9.5rb + adaptor 2A ~25rb) = **~Rp172.400**
Plus MDF 40rb + saklar 5rb = **~Rp217.000** (di bawah target Rp285.000)


## Perbandingan Shopee (dibaca langsung di Edge, 23 Nov 2026)

Dibaca dari halaman hasil pencarian Shopee (bukan API), harga terendah yang tampak:

| Item | Tokopedia (terverifikasi) | Shopee (terverifikasi) | Lebih murah |
|---|---|---|---|
| ESP32 DevKit V1 30 pin | Rp57.000 Fortuna, Bantul (250+ terjual) | Rp69.965 (Tangerang Selatan), Rp73.500 (Jakarta Barat), Rp75.900 (Bekasi). Ada Rp56.000 tapi cuma 6 terjual (Ngawi) | **Tokopedia** |
| Fan 80mm 12V | Rp17.200 Eazyfast, Kab. Bandung (stok 6) | Rp3.950 (10RB+ terjual, Blora), Rp5.000 (Surabaya), Rp6.000 JAMICON (Semarang), Rp10.600 (Jakarta Barat) | **Shopee** |
| LM2596 | Rp11.000 Zahran, Bandung (stok 1) | Rp7.855 / Rp7.920 / Rp8.800 / Rp9.900 (ada yang 10RB+ terjual) | **Shopee** |
| Adaptor 12V 2A | Rp18.799 Variasiled (varian 1A; 2A beda harga) | Rp8.750 (12V 2A 3M), Rp13.000 (Star+), Rp18.000 (VOC) | **Shopee** |

Catatan: **tidak ada penjual Bandung** untuk ESP32 maupun fan/LM2596/adaptor di hasil Shopee (Bekasi, Tangerang, Jakarta, Blora, Semarang, Surabaya). Yang Bandung justru ada di Tokopedia.

## Rekomendasi split order

- Tokopedia (Bandung/Jogja): ESP32 Rp57.000 + DHT22 Rp16.500 + Modul D4184 Rp16.500 + kabel jumper Rp9.500 = **Rp99.500**
- Shopee (1-2 toko saja biar ongkir minimal): 2 fan Rp10.000 + LM2596 Rp8.800 + adaptor 12V 2A Rp13.000 = **Rp31.800**
- Total komponen elektronik **~Rp131.300** (belum ongkir), sisa buat MDF + saklar + fuse.


## Perbandingan lengkap 8 item (23 Nov 2026)

Tokopedia = sudah diverifikasi di halaman produk. Shopee = dibaca dari kartu hasil pencarian (halaman produk Shopee BELUM dibuka satu-satu, jadi varian/pin count wajib dicek saat checkout).

| Item | Tokopedia | Shopee | Menang |
|---|---|---|---|
| ESP32 V1 30 pin | **Rp57.000** Fortuna/Bantul, 250+ terjual, spec terverifikasi 30 pin | Rp56.000 (6 terjual), Rp69.965 (4RB+), Rp73.500 (4RB+), Rp75.900 | Tokopedia |
| DHT22 AM2302 | Rp16.500 Rytechindo/Bandung | **Rp16.500** Bandung, 550 terjual | Seri |
| Fan 80mm 12V | Rp17.200 Eazyfast/Bandung (stok 6) | **Rp3.950** (10RB+, Blora), Rp5.000, Rp6.000 JAMICON | Shopee |
| Modul MOSFET D4184 | Rp16.500 Eazyfast/Bandung (stok 7) | **Rp6.000-11.900** | Shopee |
| LM2596 | Rp11.000 Zahran/Bandung (stok 1) | **Rp7.855-9.900** | Shopee |
| Adaptor 12V 2A | Rp18.799 (varian 1A) | **Rp8.750**, Rp13.000 (Star+) | Shopee |
| Kabel jumper dupont | **Rp9.500** CNC Store/Bandung (M-M+M-F+F-F) | Rp10.200 (40pcs M-M), Rp12.000 | Tokopedia |
| Fuse holder 5x20 | **Rp1.500** Eazyfast/Bandung | Rp1.500-3.200 | Seri |

### Tiga opsi keranjang

| Opsi | Isi | Total komponen | Plus/Minus |
|---|---|---|---|
| **Split** | Tokopedia: ESP32 57.000 + kabel 9.500. Shopee: DHT22 16.500 + 2 fan 10.000 + modul 6.000 + LM2596 8.800 + adaptor 13.000 + fuse 1.500 | **Rp122.300** | paling hemat, tapi 2 platform + 2x ongkir |
| **All Shopee** | ESP32 69.965 + sisanya sama | **Rp135.765** | 1 checkout, ESP32 lebih mahal 13rb |
| **All Tokopedia** | ESP32 57.000 + DHT22 16.500 + fan 34.400 + modul 16.500 + LM2596 11.000 + adaptor 25.000 + kabel 9.500 + fuse 1.500 | **Rp171.400** | semua Bandung/Jogja, tercepat, termahal |

Budget target Rp285.000 - semua opsi masuk. Sisanya buat MDF (40rb) + saklar (5rb) + ongkir.
