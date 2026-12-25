# Dashboard 2.0 — catatan migrasi & rebuild

Status: **aktif**. Dashboard lama (Dashboard 1.x / `node-red-dashboard` 3.6.6) sudah dimatikan.

| Item | Nilai |
|---|---|
| URL | http://localhost:1880/ui/chamber |
| Paket | `@flowfuse/node-red-dashboard` 1.39.0 (Dashboard 2.0) |
| Node-RED | v5.0.10, Node.js v22.23.3 |
| User dir | `C:\Users\Dzaky\.node-red` |
| Flow aktif | `~/.node-red/flows.json` — 1 tab (`tab_sd`) + 30 node (termasuk node `tab`) |
| Sumber flow | `smart-shoe-dryer/flow/flow.json` (hasil `source/gen.js`) |
| Broker | `127.0.0.1:1883` (Mosquitto lokal), tanpa TLS, tanpa will |
| Prefix MQTT | `shoedryer/esp32-01` (sama dengan firmware) |
| PWA | `/sd/manifest.webmanifest`, `/sd/sw.js` (header `service-worker-allowed: /`), `/sd/icon-192.png`, `/sd/icon-512.png` |

## Yang diubah dari paket asli (zip)

1. **Template di-regenerate dari `source/`.** `flow/flow.json` bawaan zip berisi template 135.570 char yang **beda** dengan `source/template.vue` (135.744 char): versi zip menaruh 5 `const` helper (`REASONS`, `SHORT`, `clamp`, `fmt2`, `mag`) di atas `export default`. `source/` sendiri sudah benar (helper jadi methods & `data()`), jadi tinggal `node build-template.js && node gen.js`. Tanpa ini dashboard blank: `SyntaxError: Unexpected token 'export'`.
2. **Broker** `broker.hivemq.com:1883` → `127.0.0.1:1883` (Mosquitto di laptop, sama-sama diakses ESP32).
3. **Last-will dihapus** dari config node (`willTopic: ''`). Topik `<prefix>/status` milik ESP32; will Node-RED di topik yang sama bisa menimpa status device jadi `offline` tiap Node-RED putus.
4. **`inj-sim` & `inj-will` di-disable** (`d: true`) supaya telemetri palsu tidak nyampur dengan data ESP32.
5. **Node diberi `z: "tab_sd"` + satu node `tab`.** Node flat tanpa `z` akan masuk flow "global" dan **tidak jalan** (Node-RED cuma start flow `global`, tanpa error apa pun).
6. **Dashboard 1.x dimatikan**: folder `node-red-dashboard` dipindah keluar `node_modules` → `C:\Users\Dzaky\AppData\Local\hermes\node\node-red-dashboard.d1-disabled` (reversible).
7. **`nodesExcludes` dihapus** dari `~/.node-red/settings.js` — pencocokannya substring, jadi `['node-red-dashboard']` ikut meng-exclude `@flowfuse/node-red-dashboard`.

## Perbaikan layout (15 Des) — full-bleed, satu scrollbar, tanpa clipping

**Root cause (terukur di browser, 1920×1080 sebelum perbaikan):**

| Gejala | Penyebab di flow/D2 |
|---|---|
| Dashboard cuma ~60% lebar (1152 px dari 1905 px) | `ui-group.width: 12` diterjemahkan Dashboard 2.0 jadi **lebar px tetap** (12 × 96 px) lewat inline `style="width:1152px"` di `.nrdb-ui-group` — di layout `flex` group tidak pernah ikut lebar halaman |
| Scrollbar dobel (halaman + dalam) | widget template dibungkus `.nrdb-ui-widget.nrdb-ui-template` dengan inline `grid-template-rows: repeat(24, ...)` + `grid-row-end: span 24` dan `overflow:auto`; `ui-group.height: 24` mengunci tinggi 1152 px |
| Kartu terpotong | isi template (1906 px) dipaksa masuk kotak 1152 px → ke-clip di dalam scroller |
| Header "main" nongol | `ui-group.name` dirender sebagai `.v-card-title` |
| Nav bawah rusak di HP | `.tabbar` CSS-nya `repeat(4, 1fr)` padahal tombolnya 5 → tab kelima turun baris |

**Perbaikan:**

1. **Node baru `style-page`** (`ui-template`, `templateScope: 'page:style'`, `page: cfg-page`) berisi ±20 baris CSS yang: menyembunyikan app-bar/drawer D2, mematikan padding `.v-main`/`.nrdb-ui-page`, membuat `.nrdb-ui-group` `width:100% !important`, menghapus kartu/padding group + judul `v-card-item`, dan membuat widget template `height:auto; overflow:visible; grid-template-rows:none`.
2. **`source/layout.css`** (di-append `build-template.js`) untuk sisi template: `.wrap { max-width:1600px }`, `.log` tanpa `max-height` (biar cuma ada satu scrollbar), `.chart` pakai `aspect-ratio` + `width:100%` (bukan tinggi px), tabel sesi & heatmap tidak memaksa scroll samping, `.tabbar` 5 kolom, plus breakpoint 520/760/1080/1600.
3. `ui-group.height` dibiarkan 24 (tidak dipakai lagi karena widget di-override auto) — aman kalau nanti D2 berubah.

**Hasil verifikasi di `http://127.0.0.1:1880/ui/chamber`** (diukur via CDP, bukan kira-kira):

| Lebar | group = page | scroll horizontal | scroller dalam | kartu ter-clip | elemen keluar layar | nav bawah |
|---|---|---|---|---|---|---|
| 360 | 360 = 360 | tidak | 0 | 0 | 0 | 5 tab, 1 baris |
| 768 | 753 = 753 | tidak | 0 | 0 | 0 | rail (desktop) |
| 1280 | 1265 = 1265 | tidak | 0 | 0 | 0 | rail |
| 1920 | 1905 = 1905 | tidak | 0 | 0 | 0 | rail |

Jalur perintah tetap jalan setelah perubahan: klik **Start drying** → `shoedryer/esp32-01/cmd START 90`.

**Jebakan yang ketemu saat verifikasi:** dua instance Node-RED (asli + sandbox) memakai `clientid` MQTT yang sama (`node-red-shoedryer`) → broker saling tendang, log penuh `Connected`/`Disconnected` tiap 20 detik dan publish `cmd` kadang hilang. Kalau bikin sandbox, ubah `clientid` atau matikan instance lain dulu.

## Pixel-polish (16 Des) — rail, header, kartu penuh, digital twin

**Root cause yang ketemu (diukur via CDP di `/ui/chamber`):**

| Gejala | Penyebab |
|---|---|
| Label "Chamber" kepotong / menyentuh tepi pill | rail 84 px, tombol 58 px, font 9.6 px, `padding: 10px 4px` → teks 62 px di ruang 50 px |
| Logo tidak sebaris dengan nav | brand 42×42 di kolom 84 px, tombol 58 px → tepi kiri/kanan beda |
| Judul masih "CHAMBER 01" | hard-code di `.eyebrow` **dan** di teks PNG snapshot (`fillText`) |
| Kartu ada pita kosong di bawah | kartu bukan flex column; isi pendek (Device, Deck, Cycle, RSSI) menempel atas |
| Baris kartu tidak rata & tinggi aneh | `grid-auto-rows: minmax(min-content,1fr)` membuat **semua** baris setinggi baris tertinggi (semua kartu 448 px walau isinya 191 px) |
| Caption twin nabrak border luar | `<text y="288">` di bawah shell (shell berakhir y=286), bukan di dalam frame |
| Termometer patah | tabung 404–416, bulb cx=410 cy=204 (di luar tabung), mercury x=407 width=6 tanpa clip |
| F5 di `/ui/chamber` → 404 | `ui-page.path = "chamber"`, D2 menyusun route `basePath + path` = `/ui` + `chamber` = **`/uichamber`** |

**Perbaikan:**

1. **`source/polish.css`** (baru, di-append `build-template.js` paling akhir): rail 96 px, tombol 82×… `flex-column` ikon 22 px + label 11.2 px gap 6, `padding:10px 8px`, label `nowrap + ellipsis`; brand 82×48 supaya tepi sama dengan pill; pill aktif = tombol itu sendiri (padding rata).
2. **Header** `.eyebrow` → `SMART SHOE DRYER` saja; teks PNG snapshot ikut diganti. Tidak ada lagi "chamber 01" di template (`grep` = 0).
3. **Kartu = flex column** + isi fleksibel: `.chart`, `.ring-wrap`, `.gwrap`, `.minibars`, `.log`, `.topics`, `.heat-grid` `flex:1`; note/footer `margin-top:auto`. Deck: tombol maks 132 px (tidak lagi melar jadi kotak kosong), preset nempel bawah; Cycle: ring maks 206 px.
4. **Grid per halaman pakai `grid-template-areas`** (Chamber 12/8+4/7+5/4+4+4/12/12; Twin 8+4 lalu 4+4+4; History 7+5 ×3; Health 12 lalu 4+4+4) dan `grid-auto-rows: auto` + `align-content: stretch` → baris setinggi isinya, sisa tinggi viewport dibagi rata hanya kalau halaman pendek. Di HP `grid-template-areas: none` **dan** `grid-area: auto` per kartu (kalau hanya `none`, nama area jadi garis implisit → 9 kartu sejajar satu baris).
5. **Isi kartu yang tadinya kosong** pakai data yang sudah ada: sparkline + Δ dBm RSSI (24 paket), Avg/Best/Worst RSSI di Health, "Today · runs / fan" dari store sesi, RH min/max + peak temp siklus (dari sampel), dan catatan penyimpanan 40 run di Session history.
6. **Digital twin**: viewBox 440×292, inner frame 30..360 (centerline **x=195**), fan 133/257 r=28, partikel `195 + (n-4)*26`, DHT22 di 172..218, sepatu `translate(8.5 -16)`, mist 30..360. Caption jadi pill **di dalam** inner frame (`rect y=236 h=18`, `text x=195 dominant-baseline=middle`). Termometer: tabung x=394..406 (axis 400), bulb `cx=400 cy=202`, mercury + bulb di dalam `clipPath #thermoClip`, 9 tick di x 382..392 sejajar skala 10–50 °C.
7. **Footer**: kalimat Mosquitto dihapus, sisa `SD · PHASE 3 · V1.1`; `.wrap` jadi flex column `min-height:100dvh` + `.grid { flex:1 }` → footer nempel dasar.
8. **Bug URL**: `cfg-page.path` → `"/chamber"` (leading slash). Sekarang URL tetap `/ui/chamber` setelah load & F5 (sebelumnya berubah jadi `/uichamber` → 404).
9. **History kosong saat pertama dibuka**: riwayat hanya dikirim saat ada event siklus. Template sekarang `send({cmd:'HISTORY_GET'})` di `mounted()`, `fn-cmd` menjawab snapshot `sd:sessions`, dan `sw-routeB` dapat output ke-3 (`ui.kind == 'history' → tmpl-shell`) supaya snapshot tidak muncul sebagai toast. `checkall:false` supaya pesan history tidak ikut ke cabang toast.

**Verifikasi (live `http://localhost:1880/ui/chamber`, CDP):**

| Lebar | docW = vw | scroll horizontal | scroller dalam | baris = lebar section | label nav |
|---|---|---|---|---|---|
| 360 | 360 = 360 | tidak | 0 | 1 kolom, 332 px | rail disembunyikan, tabbar 5 kolom |
| 768 | 753 = 768−scrollbar | tidak | 0 | 589 / 287+287+16 | "Chamber" 62 px di 66 px |
| 1280 | 1265 | tidak | 0 | 729+356+16 / 636+449+16 / 356×3+32 | idem, tidak ter-ellipsis |
| 1920 | 1905 | tidak | 0 | 936+460+16 / 1412 | idem |

Tinggi kartu 1280: hero/device 416, deck/count 422, gauge/brief 326, chart 412, insights 191 — tiap baris rata, `gapB` (jarak isi terakhir ke padding bawah) = **0** untuk semua kartu.

Jalur perintah diuji ulang setelah `sw-routeB` diubah: klik **Start drying** → `shoedryer/esp32-01/cmd START 90` (dicek dengan `mosquitto_sub -v`).

**Tool bantu baru** (tidak menyentuh instance asli):

```bash
bash tools/sandbox-deploy.sh   # build + push ke Node-RED sandbox :1891 (broker :1884, clientid sandbox-shoedryer)
bash tools/seed-sandbox.sh     # isi 3 siklus + telemetri ke broker sandbox
```

`tools/selftest.js` sekarang 52 check (termasuk routing ack/history/command dan `HISTORY_GET`).

## Tambahan (16 Des, sore) — kartu ETA & loading state

- **Kartu Drying ETA kehilangan padding kiri** karena `<article class="card est eta">` bentrok dengan `.eta { padding: 6px 0 2px }` milik `<div class="eta">` di dalamnya → `.eta` (extra.css, lebih akhir) menimpa `padding: 20px` milik `.card`. Nama class kartu diganti jadi `eta-card`. Pelajaran: jangan memberi class kartu yang sama dengan nama elemen di dalamnya (`eta`, `speed`, `hints`).
- **ETA saat idle**: badge "LOW CONFIDENCE" + "0 pts of RH samples used" muncul walau tidak ada siklus, dan `.minibars` kosong setinggi 56 px jadi pita kosong. Sekarang saat `state !== 'RUNNING'` badge jadi `IDLE`, baris tren menampilkan pesan "Trend bars appear once two telemetry packets have landed", dan footer jadi "No cycle running"/"N recent RH samples".
- **Skeleton chart tidak berhenti** kalau device diam (tidak publish status/telemetri sama sekali): `loading` dulu hanya di-clear oleh event `online`/telemetri. Sekarang (a) `status offline` juga meng-clear, dan (b) `mounted()` memasang timeout 6 detik yang mematikan skeleton, jadi kartu Chamber climate menampilkan "No telemetry in this window." ketimbang shimmer selamanya.

## Loop rebuild (kalau mau ubah UI)

```
cd "C:\Users\Dzaky\Documents\Smart Shoe Dryer\smart-shoe-dryer\source"
# edit template.part1.html / template.part2.html / template.part3.js / *.css / gen.js
node build-template.js     # template.vue
node gen.js                # ../flow/flow.json
node ../tools/selftest.js  # harus ALL CHECKS PASSED (47 passed)
```

Lalu salin ke Node-RED (jangan `cp` mentah — format export `{nodes, flows}` bukan format `flows.json`):

```bash
node -e "
const fs=require('fs');
const src='C:/Users/Dzaky/Documents/Smart Shoe Dryer/smart-shoe-dryer/flow/flow.json';
const nodes=JSON.parse(fs.readFileSync(src,'utf8')).nodes;
const out=[{id:'tab_sd',type:'tab',label:'Smart Shoe Dryer',disabled:false,info:''}].concat(nodes.map(n=>({...n,z:'tab_sd'})));
fs.writeFileSync('C:/Users/Dzaky/.node-red/flows.json', JSON.stringify(out,null,1));
console.log('flows.json:', out.length);
"
```

Restart Node-RED, buka `/ui/chamber`, **F5**.

## Pitfall yang sudah ketemu (jangan diulang)

- **`ui-template` SFC harus satu statement.** Parser Dashboard 2.0 (`parseSFC`) hanya menerima `<script>` yang isinya `export default { ... }` **sendiri**. Ada `const`/`function` top-level di atasnya → parser jatuh ke mode "eval JS biasa" lalu `export default` meledak: `SyntaxError: Unexpected token 'export'`. Helper harus jadi `methods` (dipanggil `this.xxx()`) atau masuk `data()`.
- **Selftest tidak menangkap error render.** `tools/selftest.js` cuma analisis statis `flow.json`; template yang rusak tetap lolos 47/47. Verifikasi render tetap harus lewat browser (cek console + isi halaman).
- **`flows` di `flow.json` kosong & node tanpa `z`.** Import lewat editor aman; kalau ditulis manual ke `flows.json`, wajib tambah node `tab` + `z`, kalau tidak semua node masuk flow global dan diam.
- **`nodesExcludes` itu substring** — jangan pakai untuk mematikan dashboard 1.x kalau 2.0 juga terpasang.
- **Cache registry `.config.nodes.json`** bisa menahan path modul lama (mis. setelah folder D1 di-rename). Hapus file itu supaya Node-RED scan ulang.
- **`.config.nodes.json` juga menunjuk path absolut**; memindahkan folder modul tanpa menghapus cache = Node-RED tetap load dari path lama.

## Verifikasi cepat

```bash
curl -s -o /dev/null -w "%{http_code}\n" http://127.0.0.1:1880/ui/chamber            # 200
curl -s -D - -o /dev/null http://127.0.0.1:1880/sd/sw.js | grep -i service-worker    # service-worker-allowed: /
mosquitto_pub -h 127.0.0.1 -t "shoedryer/esp32-01/status" -m online -r -q 1           # UI: LIVE
mosquitto_sub -h 127.0.0.1 -t "shoedryer/esp32-01/cmd" -v                            # klik Start → START 90
```

## Backup yang dibuat

| File | Isi |
|---|---|
| `~/.node-red/flows.json.bak-prerebuild-20261215-151950` | flow sebelum tulis ulang (D2, template lama) |
| `~/.node-red/flows.json.bak-pred1x-20261215-144109` | flow sebelum migrasi dari Dashboard 1.x |
| `smart-shoe-dryer/flow/flow.json.bak-d1orig` | `flow.json` asli dari zip |
| `hermes/node/node-red-dashboard.d1-disabled/` | paket Dashboard 1.x (kalau mau balik lagi) |