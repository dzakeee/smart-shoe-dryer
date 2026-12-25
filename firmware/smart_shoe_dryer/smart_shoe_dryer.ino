// ============================================================
//  SMART SHOE DRYER - ESP32  (firmware v3)
//  Board   : DOIT ESP32 DEVKIT V1 (30 pin), powered over USB
//  Library : DHT sensor library for ESPx (DHTesp) + PubSubClient
//
//  Rangkaian yang dipakai (BenchTwin: smart-shoe-dryer_usb.btw)
//    DHT22   VCC -> VIN 5V (modul 3-pin punya LDO) | GND -> GND
//            DATA -> GPIO4 (+ pull-up 10k ke 3V3)
//    MOSFET  G -> R 220R -> GPIO26 (+ pull-down 10k ke GND)
//            S -> GND | D -> fan(-) | D1 1N4001 anode, cathode ke +12V
//    Kipas 1 & 2  (+) -> +12V, (-) -> MOSFET D
//    PS1 (USB-C PD trigger) OUT+ -> +12V, OUT- -> GND (ground bersama)
//    LED bawaan GPIO2 = indikator status
//    TOMBOL FISIK: tidak ada di rangkaian ini
//
//  Kontrol : HYBRID TIMER + HUMIDITY EARLY-STOP
//    - durasi 60/90/120 menit (disimpan di NVS, tahan mati listrik)
//    - kipas jalan sampai timer habis
//    - ATAU berhenti lebih awal kalau RH <= 45% selama 10 menit
//      (baru boleh setelah 15 menit berjalan)
//    - suhu hanya dimonitor + safety cutoff 45 C
//    - semua timer pakai millis() lokal: Wi-Fi/MQTT mati tidak
//      menghentikan siklus pengeringan
//
//  Perintah (Serial Monitor & MQTT, huruf besar/kecil sama saja):
//    START            -> mulai dengan durasi tersimpan
//    START <menit>    -> set durasi lalu mulai
//    DUR:<menit>      -> ganti durasi saja (kipas tidak menyala)
//    STOP             -> stop manual
// ============================================================

#include <WiFi.h>
#include <PubSubClient.h>
#include <DHTesp.h>
#include <Preferences.h>
#include <string.h>
#include "secrets.h"

// ---------- PIN MAP (sesuai rangkaian final) ----------
#define PIN_DHT   4     // DHT22 DATA (+10k pull-up ke 3V3)
#define PIN_FAN   26    // gerbang MOSFET lewat R 220R (pull-down 10k)
#define PIN_LED   2     // LED biru bawaan board

// ---------- PARAMETER KONTROL ----------
#define SAMPLE_MS               3000UL              // DHT22 minimal 2 s
#define PUBLISH_MS              5000UL
#define RH_STOP_PCT             45.0f
#define RH_CONFIRM_MS           (10UL * 60UL * 1000UL)
#define MIN_RUN_MS              (15UL * 60UL * 1000UL)
#define TEMP_CUTOFF_C           45.0f
#define DHT_FAIL_LIMIT          5
#define DEFAULT_DURATION_MIN    90
#define REQUIRE_SENSOR_FOR_START 1   // 0 = boleh start tanpa sensor (uji bench saja)

// ---------- MQTT ----------
#define TOPIC_STATE   MQTT_PREFIX "/state"        // retained, JSON
#define TOPIC_TELEM   MQTT_PREFIX "/telemetry"    // tidak retained, JSON
#define TOPIC_STATUS  MQTT_PREFIX "/status"       // retained, LWT online/offline
#define TOPIC_CMD     MQTT_PREFIX "/cmd"          // subscribe

DHTesp dht;
WiFiClient net;
PubSubClient mqtt(net);
Preferences prefs;

enum State { ST_IDLE, ST_RUNNING, ST_DONE, ST_FAULT };
State state = ST_IDLE;

float gTemp = NAN, gHum = NAN;
int   gDhtFails = 0;
float gDurationMin = DEFAULT_DURATION_MIN;
unsigned long runStartMs = 0;
unsigned long rhLowSince = 0;          // 0 = RH tidak sedang di bawah ambang
unsigned long lastSample = 0, lastPublish = 0, lastMqttTry = 0;
const char* stopReason = "-";
bool  gStartHint = false;
bool  gWifiEnabled = false;            // false = secrets.h masih template
bool  gSwapTH = false;                 // manual/auto: tukar word suhu <-> RH
int   gSwapSus = 0;                    // pembacaan mencurigakan berturut-turut
bool  ledOn = false;
unsigned long lastLed = 0;

// ---------------------------------------------------------------- helpers
const char* stateName(State s) {
  switch (s) {
    case ST_IDLE:    return "IDLE";
    case ST_RUNNING: return "RUNNING";
    case ST_DONE:    return "DONE";
    case ST_FAULT:   return "FAULT";
  }
  return "?";
}

const char* dhtStatusName(DHTesp::DHT_ERROR_t st) {
  switch (st) {
    case DHTesp::ERROR_NONE:     return "NONE";
    case DHTesp::ERROR_TIMEOUT:  return "TIMEOUT";
    case DHTesp::ERROR_CHECKSUM: return "CHECKSUM";
  }
  return "OTHER";
}

// ---------------------------------------------------------------- diag RAW
// Baca frame 40-bit manual (bit-bang), lalu cetak byte mentahnya. Dipakai
// kalau angka DHT tidak masuk akal: dari 5 byte ini kelihatan apakah
// sensornya DHT11 (b1 dan b3 selalu 0) atau DHT22, dan berapa checksum-nya.
bool dhtRawReadBytes(uint8_t out[5]) {
  for (int i = 0; i < 5; i++) out[i] = 0;

  pinMode(PIN_DHT, OUTPUT);
  digitalWrite(PIN_DHT, LOW);
  delayMicroseconds(1800);                 // start pulse (DHT11 >=18 ms, DHT22 >=1 ms)
  pinMode(PIN_DHT, INPUT_PULLUP);
  delayMicroseconds(30);

  unsigned long t = micros();
  while (digitalRead(PIN_DHT) == HIGH) if (micros() - t > 400) return false;  // respon LOW
  t = micros();
  while (digitalRead(PIN_DHT) == LOW)  if (micros() - t > 400) return false;  // 80 us LOW
  t = micros();
  while (digitalRead(PIN_DHT) == HIGH) if (micros() - t > 400) return false;  // 80 us HIGH

  for (int i = 0; i < 40; i++) {
    t = micros();
    while (digitalRead(PIN_DHT) == LOW)  if (micros() - t > 300) return false;
    unsigned long hi = micros();
    while (digitalRead(PIN_DHT) == HIGH) if (micros() - hi > 300) return false;
    unsigned long dur = micros() - hi;     // ~26 us = 0, ~70 us = 1
    out[i / 8] <<= 1;
    if (dur > 45) out[i / 8] |= 1;
  }
  return true;
}

void dhtDiagnoseRaw() {
  uint8_t b[5];
  if (!dhtRawReadBytes(b)) {
    Serial.println("[RAW] gagal: tidak ada frame lengkap (kabel/pull-up/daya)");
    return;
  }
  uint8_t cs = (b[0] + b[1] + b[2] + b[3]) & 0xFF;
  Serial.printf("[RAW] %02X %02X %02X %02X  cek=%02X (hitung=%02X) %s\n",
                b[0], b[1], b[2], b[3], b[4], cs,
                (cs == b[4]) ? "COCOK" : "TIDAK COCOK");
  Serial.printf("[RAW] kalau DHT22 -> RH=%.1f%% T=%.1fC | kalau DHT11 -> RH=%u%% T=%uC\n",
                ((b[0] << 8) | b[1]) / 10.0f,
                (((b[2] & 0x7F) << 8) | b[3]) / 10.0f,
                b[0], b[2]);
}

// Pembungkus pembacaan DHT. Sebagian modul DHT22 clone mengirim kata SUHU
// lebih dulu baru KELEMBAPAN (kebalik dari standar). Tapi jangan gampang
// percaya: satu bacaan ngawur saat modul kekurangan daya juga bisa mirip
// word tertukar. Karena itu harus 3x berturut-turut baru ditukar, dan
// hasilnya dikunci di NVS (bisa dibatalkan dengan SWAP:0).
TempAndHumidity readDHT() {
  TempAndHumidity th = dht.getTempAndHumidity();
  bool suspicious = !isnan(th.temperature) && !isnan(th.humidity) &&
                    th.temperature > 45.0f && th.humidity <= 100.0f;

  if (!gSwapTH) {
    if (suspicious) {
      gSwapSus++;
      if (gSwapSus >= 3) {
        gSwapTH = true;
        prefs.putBool("swap", true);
        Serial.println("[DHT] 3x berturut suhu >45C -> word T/RH ditukar, swap dikunci");
      } else {
        Serial.printf("[DHT] bacaan mencurigakan (%d/3), belum ditukar\n", gSwapSus);
      }
    } else if (gSwapSus > 0) {
      Serial.println("[DHT] bacaan normal lagi, hitungan swap direset");
      gSwapSus = 0;
    }
  }

  if (gSwapTH) {
    float tmp = th.temperature;
    th.temperature = th.humidity;
    th.humidity = tmp;
  }
  return th;
}

void fanSet(bool on) { digitalWrite(PIN_FAN, on ? HIGH : LOW); }

long remainSeconds() {
  if (state != ST_RUNNING) return 0;
  unsigned long total = (unsigned long)(gDurationMin * 60000UL);
  unsigned long el = millis() - runStartMs;
  return el >= total ? 0 : (long)((total - el) / 1000UL);
}

void publishState() {
  if (!mqtt.connected()) return;
  char buf[256];
  snprintf(buf, sizeof(buf),
           "{\"state\":\"%s\",\"fan\":%d,\"duration_min\":%d,"
           "\"remain_s\":%ld,\"reason\":\"%s\"}",
           stateName(state), state == ST_RUNNING ? 1 : 0,
           (int)gDurationMin, remainSeconds(), stopReason);
  mqtt.publish(TOPIC_STATE, buf, true);
}

void goState(State s, const char* reason) {
  state = s;
  stopReason = reason;
  switch (s) {
    case ST_RUNNING:
      runStartMs = millis();
      rhLowSince = 0;
      fanSet(true);
      Serial.printf("[STATE] RUNNING (%d min)\n", (int)gDurationMin);
      break;
    case ST_IDLE:
      fanSet(false);
      Serial.println("[STATE] IDLE");
      break;
    case ST_DONE:
      fanSet(false);
      Serial.printf("[STATE] DONE (%s)\n", reason);
      break;
    case ST_FAULT:
      fanSet(false);
      Serial.printf("[STATE] FAULT (%s)\n", reason);
      break;
  }
  publishState();
}

void saveDuration(float m) {
  if (m >= 1 && m <= 240) {
    gDurationMin = m;
    prefs.putFloat("dur", gDurationMin);
  }
}

void startCycle(float minutes) {
#if REQUIRE_SENSOR_FOR_START
  if (gDhtFails > 0 || isnan(gTemp) || isnan(gHum)) {
    Serial.println("[CMD] START diabaikan: sensor belum siap (cek DHT22 di GPIO4)");
    return;
  }
#endif
  if (minutes >= 1 && minutes <= 240) saveDuration(minutes);
  goState(ST_RUNNING, "-");
}

void stopCycle() { goState(ST_IDLE, "manual"); }

// ---------------------------------------------------------------- command
// Parser dipakai bersama Serial Monitor dan MQTT: tanpa sscanf dan tanpa
// ctype, jadi tidak sensitif ke spasi / huruf besar-kecil.
bool parseNumber(const char* p, float &out) {
  while (*p == ' ') p++;
  if (*p < '0' || *p > '9') return false;
  float v = 0;
  while (*p >= '0' && *p <= '9') { v = v * 10 + (*p - '0'); p++; }
  if (*p == '.') {
    p++;
    float f = 0.1f;
    while (*p >= '0' && *p <= '9') { v += (*p - '0') * f; f /= 10; p++; }
  }
  out = v;
  return true;
}

bool hasPrefix(const char* s, const char* pre) {
  int i = 0;
  while (pre[i]) {
    char c = s[i];
    if (c >= 'a' && c <= 'z') c = c - 32;   // upper-case manual
    if (c != pre[i]) return false;
    i++;
  }
  return true;
}

void handleCommand(const char* msg) {
  const char* s = msg;
  while (*s == ' ' || *s == '\t' || *s == '\r') s++;
  if (*s == '\0') return;
  Serial.printf("[CMD] diproses: %s\n", s);

  float mins = 0;
  if (hasPrefix(s, "START ") && parseNumber(s + 6, mins)) {
    startCycle(mins);
  } else if (hasPrefix(s, "DUR:") && parseNumber(s + 4, mins)) {
    saveDuration(mins);
    Serial.printf("[CFG] durasi tersimpan = %d min\n", (int)gDurationMin);
    publishState();
  } else if (hasPrefix(s, "START")) {
    startCycle(gDurationMin);
  } else if (hasPrefix(s, "STOP")) {
    stopCycle();
  } else if (hasPrefix(s, "RAW")) {
    dhtDiagnoseRaw();
  } else if (hasPrefix(s, "SWAP:")) {
    float v = 0;
    if (parseNumber(s + 5, v)) {
      gSwapTH = (v >= 0.5f);
      prefs.putBool("swap", gSwapTH);
      Serial.printf("[CFG] swap T/RH = %d (tersimpan)\n", gSwapTH ? 1 : 0);
    }
  } else {
    Serial.printf("[CMD] tidak dikenal: %s\n", s);
  }
}

void serialConsole() {
  static char buf[64];
  static uint8_t len = 0;
  while (Serial.available()) {
    char c = Serial.read();
    if (c == '\n' || c == '\r') {
      if (len) {
        buf[len] = '\0';
        Serial.printf("[SERIAL] %s\n", buf);
        handleCommand(buf);
        len = 0;
      }
    } else if (len < sizeof(buf) - 1) {
      buf[len++] = c;
    }
  }
}

// ---------------------------------------------------------------- MQTT
void onMqtt(char* topic, byte* payload, unsigned int len) {
  char msg[64];
  if (len >= sizeof(msg)) len = sizeof(msg) - 1;
  memcpy(msg, payload, len);
  msg[len] = '\0';
  Serial.printf("[MQTT] %s -> %s\n", topic, msg);
  handleCommand(msg);
}

void mqttEnsure() {
  if (mqtt.connected() || WiFi.status() != WL_CONNECTED) return;
  if (millis() - lastMqttTry < 10000UL) return;
  lastMqttTry = millis();

  char cid[32];
  snprintf(cid, sizeof(cid), "shoe-dryer-%08X", (uint32_t)ESP.getEfuseMac());
  if (mqtt.connect(cid, nullptr, nullptr, TOPIC_STATUS, 0, true, "offline")) {
    Serial.println("[MQTT] connected");
    mqtt.publish(TOPIC_STATUS, "online", true);
    mqtt.subscribe(TOPIC_CMD);
    publishState();
  } else {
    // Bebaskan socket sebelum mencoba lagi. Tanpa ini, socket yang gagal
    // menumpuk di lwIP (maks 10) dan koneksi berikutnya ikut gagal.
    mqtt.disconnect();
    Serial.printf("[MQTT] connect gagal rc=%d wifi=%d rssi=%d heap=%u (kontrol lokal tetap jalan)\n",
                  mqtt.state(), (int)WiFi.status(), WiFi.RSSI(), (unsigned)ESP.getFreeHeap());
  }
}

void publishTelemetry() {
  char buf[256];
  snprintf(buf, sizeof(buf),
           "{\"t\":%.1f,\"h\":%.1f,\"fan\":%d,\"state\":\"%s\","
           "\"duration_min\":%d,\"remain_s\":%ld,\"start_hint\":%d,"
           "\"rssi\":%d,\"uptime_s\":%lu}",
           isnan(gTemp) ? 0.0f : gTemp, isnan(gHum) ? 0.0f : gHum,
           state == ST_RUNNING ? 1 : 0, stateName(state), (int)gDurationMin,
           remainSeconds(), gStartHint ? 1 : 0, WiFi.RSSI(), millis() / 1000UL);
  mqtt.publish(TOPIC_TELEM, buf);
}

// ---------------------------------------------------------------- setup
void setup() {
  Serial.begin(115200);
  delay(300);

  pinMode(PIN_FAN, OUTPUT);
  pinMode(PIN_LED, OUTPUT);
  fanSet(false);                 // fail-safe: kipas OFF sebelum apa pun
  digitalWrite(PIN_LED, LOW);

  prefs.begin("shoedryer", false);
  gDurationMin = prefs.getFloat("dur", DEFAULT_DURATION_MIN);
  if (!(gDurationMin >= 1 && gDurationMin <= 240)) gDurationMin = DEFAULT_DURATION_MIN;
  gSwapTH = prefs.getBool("swap", false);

  Serial.println();
  Serial.println("=== SMART SHOE DRYER v3 ===");
  Serial.println("DHT22 DATA=GPIO4 | FAN(MOSFET)=GPIO26 | LED=GPIO2");
  Serial.printf("[BOOT] durasi tersimpan = %d min\n", (int)gDurationMin);

  // AUTO_DETECT: library mendeteksi sendiri DHT11 / DHT22 / DHT21, jadi
  // modul yang salah label atau DHT11-menyamar-DHT22 tetap terbaca benar.
  dht.setup(PIN_DHT, DHTesp::AUTO_DETECT);

  // Cek awal: kalau sensor tidak menjawab, log ini langsung menyebut sebabnya
  // (TIMEOUT = tidak ada sinyal / tanpa pull-up, CHECKSUM = sensor/tipe salah).
  TempAndHumidity probe = readDHT();
  Serial.printf("[DHT] cek awal: status=%s t=%.1f h=%.1f\n",
                dhtStatusName(dht.getStatus()),
                isnan(probe.temperature) ? 0.0f : probe.temperature,
                isnan(probe.humidity) ? 0.0f : probe.humidity);

  WiFi.mode(WIFI_STA);
  WiFi.setAutoReconnect(true);
  WiFi.setSleep(false);
  // Kalau secrets.h masih berisi template, jangan buang waktu mencoba
  // menyambung: alat tetap 100% jalan lewat Serial Monitor.
  gWifiEnabled = (strcmp(WIFI_SSID, "ISI_NAMA_WIFI") != 0 && WIFI_SSID[0] != '\0');
  if (gWifiEnabled) {
    WiFi.begin(WIFI_SSID, WIFI_PASS);
    Serial.printf("[WIFI] menyambung ke \"%s\" (tidak memblokir alat)\n", WIFI_SSID);
  } else {
    Serial.println("[WIFI] secrets.h belum diisi -> mode offline (kontrol via Serial)");
  }

  mqtt.setServer(MQTT_HOST, MQTT_PORT);
  mqtt.setCallback(onMqtt);
  mqtt.setKeepAlive(30);
  mqtt.setBufferSize(384);

  goState(ST_IDLE, "boot");
  Serial.println("[BOOT] perintah: START | STOP | START <menit> | DUR:<menit> | RAW | SWAP:0/1");
}

// ---------------------------------------------------------------- loop
void loop() {
  if (gWifiEnabled) {              // tanpa kredensial: nol percobaan jaringan
    mqttEnsure();
    mqtt.loop();
  }
  serialConsole();

  // --- sampling DHT22 tiap 3 detik ---
  if (millis() - lastSample >= SAMPLE_MS) {
    lastSample = millis();
    TempAndHumidity th = readDHT();
    float t = th.temperature, h = th.humidity;

    if (dht.getStatus() != DHTesp::ERROR_NONE || isnan(t) || isnan(h)) {
      gDhtFails++;
      // Diagnostik wiring: log saat pertama gagal lalu tiap ~15 detik,
      // di state apa pun (bukan cuma RUNNING), supaya sebabnya kelihatan.
      if (gDhtFails == 1 || (gDhtFails % 5) == 0) {
        Serial.printf("[DHT] gagal baca ke-%d, status=%s -> cek VCC/GND/DATA + pull-up 10k\n",
                      gDhtFails, dhtStatusName(dht.getStatus()));
      }
      if (gDhtFails >= DHT_FAIL_LIMIT && state == ST_RUNNING) {
        Serial.println("[DHT] gagal 5x berturut-turut -> FAULT");
        goState(ST_FAULT, "sensor_fail");
      }
    } else {
      if (gDhtFails > 0) Serial.println("[DHT] OK, sensor terbaca lagi");
      gDhtFails = 0;
      gTemp = t;
      gHum  = h;
      gStartHint = (gHum >= 60.0f);

      if (state == ST_RUNNING) {
        unsigned long elapsed = millis() - runStartMs;

        if (gTemp > TEMP_CUTOFF_C) {                                       // 1) safety
          goState(ST_FAULT, "over_temp");
        } else if (elapsed >= (unsigned long)(gDurationMin * 60000UL)) {   // 2) timer
          goState(ST_DONE, "timer");
        } else if (elapsed >= MIN_RUN_MS) {                                // 3) early-stop
          if (gHum <= RH_STOP_PCT) {
            if (rhLowSince == 0) rhLowSince = millis();
            else if (millis() - rhLowSince >= RH_CONFIRM_MS) goState(ST_DONE, "dry");
          } else {
            rhLowSince = 0;                                                // hysteresis
          }
        }
      }
    }
  }

  // --- telemetry tiap 5 detik (Serial + MQTT) ---
  if (millis() - lastPublish >= PUBLISH_MS) {
    lastPublish = millis();
    Serial.printf("[TELEM] t=%.1f h=%.1f fan=%d state=%s remain=%lds dur=%d\n",
                  isnan(gTemp) ? 0.0f : gTemp, isnan(gHum) ? 0.0f : gHum,
                  state == ST_RUNNING ? 1 : 0, stateName(state),
                  remainSeconds(), (int)gDurationMin);
    if (mqtt.connected()) publishTelemetry();
  }

  // --- LED status ---
  switch (state) {
    case ST_RUNNING: digitalWrite(PIN_LED, HIGH); break;
    case ST_DONE:                                     // kedip lambat
      if (millis() - lastLed > 500) { lastLed = millis(); ledOn = !ledOn; digitalWrite(PIN_LED, ledOn); }
      break;
    case ST_FAULT:                                    // kedip cepat
      if (millis() - lastLed > 150) { lastLed = millis(); ledOn = !ledOn; digitalWrite(PIN_LED, ledOn); }
      break;
    case ST_IDLE: digitalWrite(PIN_LED, LOW); break;
  }

  delay(10);
}