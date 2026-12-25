# Daftar Belanja — Smart Shoe Dryer (target Rp285.000)

Wilayah: Bandung. Cari di Shopee/Tokopedia dengan filter **Lokasi: Bandung** (`fcity=Bandung` di Tokopedia).

| # | Komponen | Spek yang HARUS cocok | Qty | Harga target | Kata kunci cari |
|---|---|---|---|---|---|
| 1 | ESP32 DevKit V1 | **30 pin**, modul `ESP32-WROOM-32`, micro-USB, bisa di-flash Arduino IDE | 1 | Rp75.000 | `esp32 devkit v1 30 pin` |
| 2 | DHT22 / AM2302 | **DHT22**, bukan DHT11. Modul atau sensor telanjang + pull-up 10k | 1 | Rp25.000 | `dht22 am2302 module` |
| 3 | Kipas DC 12V | **12V**, 2 kabel (bukan 5V, bukan 4-pin PWM), ukuran 80mm/92mm | 2 | Rp15.000/pcs | `fan dc 12v 80mm 2pin` |
| 4 | MOSFET logic-level | **IRLZ44N** / **AOD4184** / **IRL540N**. JANGAN IRF540 (butuh 10V gate) | 1 | Rp7.500 | `mosfet irlz44n to-220` |
| 5 | Adaptor 12V | **12V 2A**, jack DC 5.5mm | 1 | Rp35.000 | `adaptor 12v 2a` |
| 6 | LM2596 buck | Modul adjustable, output diset 5.0V | 1 | Rp10.000 | `lm2596 step down module` |
| 7 | MDF / plywood | 3–6mm, sisa/potongan juga boleh | — | Rp40.000 | (toko material / kayu) |
| 8 | Kabel, resistor, konektor | kabel jumper, resistor 220R + 10k, header, DC jack | — | Rp20.000 | `kabel jumper dupont` |
| 9 | Sakelar + fuse | saklar toggle 250V + fuse holder + fuse 2A | 1 set | Rp15.000 | `fuse holder 2a` |
| 10 | Cadangan | terminal block, selotip, lem | — | Rp20.000 | — |

Total target: **Rp285.000** (realistis Rp300.000–350.000 kalau semua baru).

## Ciri deskripsi produk yang SALAH (jangan dibeli)

- ESP32 ditulis **38 pin** → itu DevKitC, bukan V1 30 pin (pin-nya beda posisi; kode tetap jalan tapi wiring diagram kita 30 pin).
- DHT22 tapi foto/spek di deskripsi nulis **"DHT11"** atau "AM2301" → beda akurasi dan beda harga; AM2301 = DHT21.
- MOSFET **IRF540 / IRFZ44N** → bukan logic-level, di gate 3.3V gak akan jenuh, kipas lemah/panas.
- Kipas **5V** atau **4-pin PWM (PC fan)** → 4-pin butuh sinyal PWM terpisah; kita pakai 2 kabel.
- Adaptor **12V 1A** → terlalu mepet; 2 kipas + ESP32 bisa lewat batas.
- LM2596 **fixed 5V** versi modul kecil 3 pin tanpa potensiometer → tetap boleh, tapi pastikan outputnya 5V.
- Sakelar/fuse **tidak ada** di deskripsi paket → beli terpisah, jangan dihilangkan (alasan keselamatan).

## Yang perlu dicek di deskripsi sebelum checkout

1. Foto produk = barang yang dikirim (bukan gambar ilustrasi).
2. Rating ≥ 4.7 dan ada ulasan yang nyebut "sudah dites nyala".
3. Lokasi toko **Bandung** (biar bisa COD/instant dan ongkir murah).
4. Stok, bukan pre-order (PO 7–14 hari bakal bikin molor dari jadwal 4 minggu).
