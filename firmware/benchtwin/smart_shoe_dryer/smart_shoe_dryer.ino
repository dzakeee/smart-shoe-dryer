// ============================================================
//  SMART SHOE DRYER - ESP32
//  Board   : DOIT ESP32 DEVKIT V1
//  Library : DHT sensor library (Adafruit)
//
//  Kontrol : HYBRID TIMER + HUMIDITY EARLY-STOP
//    - Durasi dipilih (60 / 90 / 120 menit)
//    - Kipas jalan sampai timer habis
//    - ATAU berhenti lebih awal kalau RH <= 45% selama 10 menit
//      (baru boleh setelah 15 menit berjalan)
//    - Suhu hanya dimonitor + safety cutoff 45 C
//    - Tombol fisik DIHAPUS. Kontrol lewat Serial / MQTT.
//
//  USE_MQTT 0 = simulasi lokal (BenchTwin), 1 = MQTT aktif
// ============================================================

#include <DHT.h>
#include <Preferences.h>

#define USE_MQTT 0

// ---------- PIN ----------
#define PIN_DHT   4     // DHT22 DATA
#define PIN_FAN   26    // MOSFET module SIG
#define PIN_LED   2     // LED bawaan board

// ---------- PARAMETER ----------
#define SAMPLE_MS             3000UL
#define PUBLISH_MS            5000UL
#define RH_STOP_PCT           45.0f
#define RH_CONFIRM_MS         (10UL * 60UL * 1000UL)
#define MIN_RUN_MS            (15UL * 60UL * 1000UL)
#define TEMP_CUTOFF_C         45.0f
#define DHT_FAIL_LIMIT        5
#define DEFAULT_DURATION_MIN  90
#define REQUIRE_SENSOR_FOR_START 1

#if USE_MQTT
#include <WiFi.h>
#include <PubSubClient.h>
const char* WIFI_SSID = "Wokwi-GUEST";
const char* WIFI_PASS = "";
const char* MQTT_HOST = "broker.hivemq.com";
const uint16_t MQTT_PORT = 1883;
#define MQTT_PREFIX "shoedryer/esp32-01"
#define TOPIC_STATE  MQTT_PREFIX "/state"
#define TOPIC_TELEM  MQTT_PREFIX "/telemetry"
#define TOPIC_STATUS MQTT_PREFIX "/status"
#define TOPIC_CMD    MQTT_PREFIX "/cmd"
WiFiClient net;
PubSubClient mqtt(net);
unsigned long lastMqttTry = 0;
#endif

// ---------- STATE ----------
enum State { ST_IDLE, ST_RUNNING, ST_DONE, ST_FAULT };
State state = ST_IDLE;

DHT dht(PIN_DHT, DHT22);
Preferences prefs;

float gTemp = NAN, gHum = NAN;
int   gDhtFails = 0;
float gDurationMin = DEFAULT_DURATION_MIN;
unsigned long runStartMs = 0;
unsigned long rhLowSince = 0;
unsigned long lastSample = 0, lastPublish = 0, lastPing = 0;
const char* stopReason = "-";
bool  ledOn = false;
unsigned long lastLed = 0;

const char* stateName(State s) {
  switch (s) {
    case ST_IDLE:    return "IDLE";
    case ST_RUNNING: return "RUNNING";
    case ST_DONE:    return "DONE";
    case ST_FAULT:   return "FAULT";
  }
  return "?";
}

void fanSet(bool on) { digitalWrite(PIN_FAN, on ? HIGH : LOW); }

long remainSeconds() {
  if (state != ST_RUNNING) return 0;
  unsigned long total = (unsigned long)(gDurationMin * 60000UL);
  unsigned long el = millis() - runStartMs;
  return el >= total ? 0 : (long)((total - el) / 1000UL);
}

#if USE_MQTT
void publishState() {
  char buf[256];
  snprintf(buf, sizeof(buf),
           "{\"state\":\"%s\",\"fan\":%d,\"duration_min\":%d,"
           "\"remain_s\":%ld,\"reason\":\"%s\"}",
           stateName(state), state == ST_RUNNING ? 1 : 0,
           (int)gDurationMin, remainSeconds(), stopReason);
  mqtt.publish(TOPIC_STATE, buf, true);
}
#else
void publishState() {}
#endif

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

void startCycle(float minutes) {
#if REQUIRE_SENSOR_FOR_START
  if (gDhtFails > 0 || isnan(gTemp) || isnan(gHum)) {
    Serial.println("[CMD] START ignored: sensor not ready (check DHT22 on GPIO4)");
    return;
  }
#endif
  if (minutes >= 1 && minutes <= 240) {
    gDurationMin = minutes;
    prefs.putFloat("dur", gDurationMin);
  }
  goState(ST_RUNNING, "-");
}

void stopCycle() { goState(ST_IDLE, "manual"); }

// ---------- COMMAND ----------
// START | STOP | START <menit> | DUR:<menit>
void handleCommand(const char* msg) {
  char cmd[64];
  strncpy(cmd, msg, sizeof(cmd) - 1);
  cmd[sizeof(cmd) - 1] = '\0';

  char* s = cmd;
  while (*s == ' ' || *s == '\t' || *s == '\r') s++;
  for (char* q = s; *q; ++q) *q = toupper((unsigned char)*q);
  int n = strlen(s);
  while (n > 0 && (s[n - 1] == ' ' || s[n - 1] == '\r')) s[--n] = '\0';
  if (n == 0) return;

  float mins = 0;
  if (sscanf(s, "START %f", &mins) == 1 || sscanf(s, "DUR:%f", &mins) == 1) {
    startCycle(mins);
  } else if (strncmp(s, "START", 5) == 0) {
    startCycle(gDurationMin);
  } else if (strncmp(s, "STOP", 4) == 0) {
    stopCycle();
  } else {
    Serial.printf("[CMD] unknown: %s\n", s);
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

#if USE_MQTT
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
  if (millis() - lastMqttTry < 5000UL) return;
  lastMqttTry = millis();

  String cid = String("shoe-dryer-") + String((uint32_t)ESP.getEfuseMac(), HEX);
  if (mqtt.connect(cid.c_str(), nullptr, nullptr, TOPIC_STATUS, 0, true, "offline")) {
    Serial.println("[MQTT] connected");
    mqtt.publish(TOPIC_STATUS, "online", true);
    mqtt.subscribe(TOPIC_CMD);
    publishState();
  } else {
    Serial.printf("[MQTT] connect failed rc=%d (local control unaffected)\n", mqtt.state());
  }
}

void publishTelemetry() {
  char buf[256];
  snprintf(buf, sizeof(buf),
           "{\"t\":%.1f,\"h\":%.1f,\"fan\":%d,\"state\":\"%s\","
           "\"duration_min\":%d,\"remain_s\":%ld,\"rssi\":%d,\"uptime_s\":%lu}",
           isnan(gTemp) ? 0.0f : gTemp, isnan(gHum) ? 0.0f : gHum,
           state == ST_RUNNING ? 1 : 0, stateName(state),
           (int)gDurationMin, remainSeconds(), WiFi.RSSI(), millis() / 1000UL);
  mqtt.publish(TOPIC_TELEM, buf);
}
#endif

// ---------- SETUP ----------
void setup() {
  Serial.begin(115200);
  delay(300);

  pinMode(PIN_FAN, OUTPUT);
  pinMode(PIN_LED, OUTPUT);
  fanSet(false);              // fail-safe: kipas OFF dulu
  digitalWrite(PIN_LED, LOW);

  prefs.begin("shoedryer", false);
  gDurationMin = prefs.getFloat("dur", DEFAULT_DURATION_MIN);
  Serial.printf("[BOOT] durasi default = %d min\n", (int)gDurationMin);

  dht.begin();

#if USE_MQTT
  WiFi.mode(WIFI_STA);
  WiFi.setAutoReconnect(true);
  WiFi.begin(WIFI_SSID, WIFI_PASS);
  mqtt.setServer(MQTT_HOST, MQTT_PORT);
  mqtt.setCallback(onMqtt);
  mqtt.setKeepAlive(30);
#endif

  goState(ST_IDLE, "boot");
  Serial.println("[BOOT] perintah: START | STOP | START <menit> | DUR:<menit>");
}

// ---------- LOOP ----------
void loop() {
#if USE_MQTT
  mqttEnsure();
  mqtt.loop();
#endif
  serialConsole();

  // --- sampling sensor tiap 3 detik ---
  if (millis() - lastSample >= SAMPLE_MS) {
    lastSample = millis();

    float t = dht.readTemperature();
    float h = dht.readHumidity();

    if (isnan(t) || isnan(h)) {
      if (++gDhtFails >= DHT_FAIL_LIMIT && state == ST_RUNNING) {
        Serial.printf("[DHT] gagal baca %d kali -> cek kabel DATA\n", gDhtFails);
        goState(ST_FAULT, "sensor_fail");
      }
    } else {
      gDhtFails = 0;
      gTemp = t;
      gHum  = h;

      // --- logika kontrol, hanya saat RUNNING ---
      if (state == ST_RUNNING) {
        unsigned long elapsed = millis() - runStartMs;

        // 1) safety: over-temperature
        if (gTemp > TEMP_CUTOFF_C) {
          goState(ST_FAULT, "over_temp");
        }
        // 2) timer habis
        else if (elapsed >= (unsigned long)(gDurationMin * 60000UL)) {
          goState(ST_DONE, "timer");
        }
        // 3) early-stop kelembapan
        else if (elapsed >= MIN_RUN_MS) {
          if (gHum <= RH_STOP_PCT) {
            if (rhLowSince == 0) rhLowSince = millis();
            else if (millis() - rhLowSince >= RH_CONFIRM_MS) goState(ST_DONE, "dry");
          } else {
            rhLowSince = 0;   // hysteresis
          }
        }
      }
    }
  }

  // --- telemetry tiap 5 detik ---
  if (millis() - lastPublish >= PUBLISH_MS) {
    lastPublish = millis();
    Serial.printf("[TELEM] t=%.1f h=%.1f fan=%d state=%s remain=%ld\n",
                  isnan(gTemp) ? 0.0f : gTemp,
                  isnan(gHum) ? 0.0f : gHum,
                  state == ST_RUNNING ? 1 : 0,
                  stateName(state), remainSeconds());
#if USE_MQTT
    if (mqtt.connected()) publishTelemetry();
#endif
  }

  // --- LED status ---
  switch (state) {
    case ST_RUNNING: digitalWrite(PIN_LED, HIGH); break;
    case ST_DONE:
      if (millis() - lastLed > 500) { lastLed = millis(); ledOn = !ledOn; digitalWrite(PIN_LED, ledOn); }
      break;
    case ST_FAULT:
      if (millis() - lastLed > 150) { lastLed = millis(); ledOn = !ledOn; digitalWrite(PIN_LED, ledOn); }
      break;
    case ST_IDLE: digitalWrite(PIN_LED, LOW); break;
  }

  delay(10);
}