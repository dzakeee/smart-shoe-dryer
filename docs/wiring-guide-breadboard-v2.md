# Panduan Wiring Smart Shoe Dryer — Breadboard

**Target:** ESP32 DevKit V1 + DHT22 + MOSFET + 2 kipas 12V + tombol  
**Catatan:** Pakai power supply yang udah ada fuse & switch built-in. Kipas pakai jumper wire (+/-).

---

## 1. Komponen yang Dibutuhkan

| Komponen | Jumlah | Keterangan |
|----------|--------|------------|
| ESP32 DevKit V1 | 1 | Board utama |
| DHT22 | 1 | Sensor suhu & kelembapan |
| MOSFET logic-level | 1 | IRLZ44N / IRLZ34N / AO3400 (bukan IRF520!) |
| Kipas DC 12V | 2 | Kipas pengering |
| Tombol push button | 1 | Untuk kontrol manual |
| Resistor 10k Ω | 2 | Pull-up DHT22 + gate MOSFET |
| Resistor 100-220 Ω | 1 | Proteksi gate MOSFET |
| Dioda flyback 1N4007 | 1 | Proteksi balik dari kipas |
| Breadboard | 1 | Minimal 830 titik |
| Jumper wire | secukupnya | Male-male, male-female |
| Power supply 12V | 1 | Yang udah ada fuse & switch |

---

## 2. Pin Map ESP32 (dari firmware)

```
GPIO4  → DHT22 DATA
GPIO26 → MOSFET GATE (kontrol kipas)
GPIO27 → Tombol (INPUT_PULLUP, ke GND saat ditekan)
GPIO2  → LED on-board (udah ada di board, nggak perlu wiring)
3.3V   → Power DHT22 + pull-up resistor
GND    → Ground bersama
```

---

## 3. Langkah-Langkah Wiring

### Langkah 1: Pasang ESP32 di Breadboard

1. Colok ESP32 di tengah breadboard, straddle di tengah (kiri-kanan ada power rail)
2. Pastikan pin ESP32 nggak tertekan terlalu dalam
3. **JANGAN** colok USB dulu

### Langkah 2: Wiring DHT22 (GPIO4)

**Komponen:** DHT22 + resistor 10k Ω

1. **Pin 1 (VCC) DHT22** → colok ke **power rail + breadboard** (merah)
2. **Pin 2 (DATA) DHT22** → colok ke **GPIO4 ESP32**
3. **Pin 2 (DATA) DHT22** → colok ke **resistor 10k Ω** satu kaki
4. **Resistor 10k Ω** kaki lain → colok ke **power rail + breadboard** (pull-up ke 3.3V)
5. **Pin 3 (NC) DHT22** → nggak dipakai, biarin kosong
6. **Pin 4 (GND) DHT22** → colok ke **power rail - breadboard** (birat/hitam)

**Visual:**
```
DHT22 Pin 1 (VCC) ──────→ Power rail (+)
DHT22 Pin 2 (DATA) ─────→ GPIO4 ESP32
DHT22 Pin 2 (DATA) ─────→ Resistor 10k ──→ Power rail (+)
DHT22 Pin 4 (GND) ──────→ Power rail (-)
```

### Langkah 3: Wiring MOSFET (GPIO26)

**Komponen:** MOSFET IRLZ44N + resistor 100-220 Ω + resistor 10k Ω + dioda 1N4007

**Penting:** MOSFET IRLZ44N punya 3 pin: **Gate (G), Drain (D), Source (S)**  
Dari depan (tulisan menghadap lu), pin dari kiri ke kanan: **G-D-S**

1. **GPIO26 ESP32** → **resistor 100-220 Ω** → **Gate MOSFET**
2. **Gate MOSFET** → **resistor 10k Ω** → **Source MOSFET** (pull-down, biar gate nggak floating)
3. **Source MOSFET** → **power rail - breadboard** (GND)
4. **Drain MOSFET** → **kipas (+)** via jumper wire
5. **Kipas (-)** → **power supply 12V negatif**
6. **Dioda 1N4007:** anoda (garis di badan dioda = katoda, arah ke power supply +) → **Drain MOSFET**  
   Katoda (garis) → **kipas (+)** / power supply +

**Visual:**
```
GPIO26 ──→ Resistor 100-220Ω ──→ Gate MOSFET
                                    │
                              Resistor 10kΩ
                                    │
                              Source MOSFET ──→ GND

Drain MOSFET ──→ Kipas (+)
Kipas (-) ──→ Power supply (-)

Dioda 1N4007:
  Anoda ──→ Drain MOSFET
  Katoda (garis) ──→ Kipas (+) / Power supply (+)
```

### Langkah 4: Wiring Tombol (GPIO27)

**Komponen:** Push button

1. **GPIO27 ESP32** → colok ke **satu kaki tombol**
2. **Kaki tombol lain** → colok ke **power rail - breadboard** (GND)
3. Tombol nggak butuh resistor tambahan karena ESP32 pakai `INPUT_PULLUP`

**Visual:**
```
GPIO27 ──→ Tombol ──→ Power rail (-)
```

### Langkah 5: Power Supply ke Breadboard

1. **Power supply 12V positif (+)** → colok ke **power rail + breadboard** (merah)
2. **Power supply 12V negatif (-)** → colok ke **power rail - breadboard** (birat/hitam)
3. **GND power supply** → colok ke **GND ESP32** (wajib! biar referensi ground sama)

**Penting:** Power supply 12V **TIDAK** boleh colok langsung ke ESP32. ESP32 cuma butuh 5V via USB atau Vin. Kipas yang pakai 12V.

### Langkah 6: ESP32 Power

**Opsi A (untuk testing):** Colok ESP32 ke laptop via USB micro. Power supply 12V cuma buat kipas.

**Opsi B (untuk operasi standalone):** Colok power supply 12V ke pin **Vin** ESP32 + **GND**. ESP32 akan regulate ke 3.3V sendiri.

**Rekomendasi:** Pakai Opsi A dulu buat testing. Kalau udah jalan, pindah ke Opsi B.

---

## 4. Checklist Wiring

Sebelum nyalain, cek ulang:

- [ ] DHT22 VCC ke power rail +
- [ ] DHT22 DATA ke GPIO4
- [ ] DHT22 DATA ke resistor 10k ke power rail + (pull-up)
- [ ] DHT22 GND ke power rail -
- [ ] GPIO26 ke resistor 100-220Ω ke Gate MOSFET
- [ ] Gate MOSFET ke resistor 10k ke Source MOSFET
- [ ] Source MOSFET ke GND
- [ ] Drain MOSFET ke kipas (+)
- [ ] Kipas (-) ke power supply (-)
- [ ] Dioda 1N4007: anoda ke Drain, katoda ke kipas (+)
- [ ] GPIO27 ke tombol ke GND
- [ ] Power supply + ke power rail +
- [ ] Power supply - ke power rail -
- [ ] GND power supply ke GND ESP32
- [ ] ESP32 colok USB (untuk testing) ATAU Vin + GND (standalone)

---

## 5. Urutan Nyalain

1. **Pastikan semua wiring benar** (cek checklist di atas)
2. **Colok USB ESP32 ke laptop** (jangan colok power supply dulu)
3. **Nyalain power supply 12V** (switch ON)
4. **Buka Serial Monitor** di Arduino IDE, baud rate 115200
5. **Kirim perintah:** `START 1` (siklus 1 menit buat testing)
6. **观察:** Kipas harusnya nyala, LED GPIO2 nyala

**Kalau kipas nggak nyala:**
- Cek MOSFET pinout (G-D-S dari depan)
- Cek dioda arah (katoda = garis di badan dioda)
- Cek GND bersama antara ESP32 dan power supply

---

## 6. Troubleshooting

| Masalah | Kemungkinan penyebab | Solusi |
|---------|---------------------|--------|
| ESP32 nggak ke-detect | Kabel USB charge-only | Ganti kabel |
| DHT22 gagal baca | Pull-up resistor nggak ada | Pasang resistor 10k antara DATA ke VCC |
| Kipas nggak nyala | MOSFET pinout salah | Cek G-D-S dari depan |
| Kipas nyala terus | Gate MOSFET floating | Pasang resistor 10k antara Gate ke Source |
| ESP32 reset sendiri | Power nggak stabil | Pakai power supply yang lebih kuat |
| Serial Monitor nggak muncul | COM port nggak ada | Install driver CP2102/CH340 |

---

## 7. Catatan Penting

1. **JANGAN colok power supply 12V ke ESP32 langsung.** ESP32 max input 5V via USB atau Vin (regulated).
2. **Dioda flyback WAJIB.** Tanpa dioda, MOSFET bisa rusak dalam beberapa siklus karena kickback dari kipas.
3. **GND harus bersama.** Power supply GND harus nyambung ke ESP32 GND. Kalau nggak, sinyal MOSFET nggak akan jalan.
4. **MOSFET logic-level.** IRLZ44N bisa switch penuh dengan 3.3V gate. IRF520 nggak bisa (butuh 5V+).
5. **Kipas polaritas.** Kipas punya + dan -. Kalau terbalik, kipas nggak akan muter (atau malah balik arahnya).

---

## 8. Kalau Mau Lebih Rapi

- Pakai **solderless breadboard** yang ukurannya besar (830 titik) biar muat semua
- Pakai **jumper wire berwarna** sesuai fungsi: merah = +, hitam = -, warna lain = sinyal
- **Rapikan wiring** biar nggak kusut, susah dicek kalau ada masalah
- Kalau udah sering bongkar-pasang, pertimbangkan ** PCB prototype** atau **perfboard**

---

**Selesai!** Kalau ada yang bingung, tanya aja. Gua bisa bantu troubleshooting kalau ada masalah.
