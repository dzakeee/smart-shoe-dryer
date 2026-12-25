// ============================================================
//  SMART SHOE DRYER - ESP32 Firmware  [WOKWI SIMULATION BUILD]
//  ESP32 DevKit V1 + DHT22 + 1-channel logic-level MOSFET (2x 12V fan)
//
//  Control strategy: HYBRID TIMER + HUMIDITY EARLY-STOP (option C)
//    - User picks a run duration (60 / 90 / 120 minutes).
//    - Fan runs until the timer expires.
//    - OR stops earlier if relative humidity stays below RH_STOP_PCT
//      for RH_CONFIRM_MS (early-stop only after MIN_RUN_MS of drying).
//    - Temperature is monitored only: safety cutoff at TEMP_CUTOFF_C.
//    - Automatic control runs entirely on the ESP32. Wi-Fi / MQTT / Node-RED
//      failure never stops the drying cycle.
// ============================================================

#include <WiFi.h>
#include <PubSubClient.h>
#include <DHTesp.h>   // DHT sensor library for ESPx (works reliably on ESP32)
#include <Preferences.h>
// ---------------- WOKWI SIMULATOR SETTINGS ----------------
#define WIFI_SSID   "Wokwi-GUEST"
#define WIFI_PASS   ""
#define MQTT_HOST   "test.mosquitto.org"
#define MQTT_PORT   1883
#define MQTT_PREFIX "shoedryer/wokwi/esp32-01"
// ----------------------------------------------------------


// ---------- PIN MAP (final) ----------
#define PIN_DHT       4     // DHT22 data  (10k pull-up to 3.3V)
#define PIN_FAN       26    // MOSFET gate (100-220R series, 10k gate->GND)
#define PIN_LED       2     // on-board blue LED
#define PIN_BTN       27    // manual push button to GND, INPUT_PULLUP

// ---------- CONTROL PARAMETERS (tune after prototype testing) ----------
#define SAMPLE_MS             3000UL              // DHT22 min interval = 2s
#define PUBLISH_MS            5000UL
#define RH_STOP_PCT           45.0f               // early-stop threshold
#define RH_CONFIRM_MS         (10UL * 60UL * 1000UL)
#define MIN_RUN_MS            (15UL * 60UL * 1000UL)
#define TEMP_CUTOFF_C         45.0f
#define DHT_FAIL_LIMIT        5
#define DEFAULT_DURATION_MIN  90
#define BTN_DEBOUNCE_MS       60UL
#define REQUIRE_SENSOR_FOR_START 1   // set 0 only for a bench test without the sensor

// ---------- MQTT TOPICS ----------
#define TOPIC_STATE   MQTT_PREFIX "/state"        // retained, JSON
#define TOPIC_TELEM   MQTT_PREFIX "/telemetry"    // not retained, JSON
#define TOPIC_STATUS  MQTT_PREFIX "/status"       // retained LWT online/offline
#define TOPIC_CMD     MQTT_PREFIX "/cmd"          // subscribed

DHTesp dht;
WiFiClient net;
PubSubClient mqtt(net);
Preferences prefs;

enum State { ST_IDLE, ST_RUNNING, ST_DONE, ST_FAULT };
State state = ST_IDLE;

float   gTemp = NAN, gHum = NAN;
int     gDhtFails = 0;
float   gDurationMin   = DEFAULT_DURATION_MIN;
unsigned long runStartMs = 0;
unsigned long rhLowSince = 0;       // 0 = humidity not currently below threshold
unsigned long lastSample = 0, lastPublish = 0, lastMqttTry = 0;
const char* stopReason = "-";
bool    gRhStartHint = false;       // true = humidity high enough to bother starting
bool    ledOn = false;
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

void fanSet(bool on) { digitalWrite(PIN_FAN, on ? HIGH : LOW); }

void publishState(const char* extra = nullptr) {
  char buf[320];
  snprintf(buf, sizeof(buf),
           "{\"state\":\"%s\",\"fan\":%d,\"duration_min\":%d,"
           "\"remain_s\":%ld,\"reason\":\"%s\"%s%s}",
           stateName(state), state == ST_RUNNING ? 1 : 0, (int)gDurationMin,
           remainSeconds(), stopReason,
           extra ? "," : "", extra ? extra : "");
  mqtt.publish(TOPIC_STATE, buf, true);
}

long remainSeconds() {
  if (state != ST_RUNNING) return 0;
  unsigned long total = (unsigned long)(gDurationMin * 60000UL);
  unsigned long el = millis() - runStartMs;
  return el >= total ? 0 : (long)((total - el) / 1000UL);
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

void startCycle(float minutes) {
  // A drying cycle without sensor feedback is pointless and hides wiring
  // faults, so refuse to start until the DHT22 has answered.
  if (REQUIRE_SENSOR_FOR_START && (gDhtFails > 0 || isnan(gTemp) || isnan(gHum))) {
    Serial.println("[CMD] START ignored: sensor not ready (check DHT22 on GPIO4)");
    return;
  }
  if (minutes >= 1 && minutes <= 240) {
    gDurationMin = minutes;
    prefs.putFloat("dur", gDurationMin);
  }
  goState(ST_RUNNING, "-");
}

void stopCycle() { goState(ST_IDLE, "manual"); }

// ---------------------------------------------------------------- commands
// Shared by MQTT and the serial monitor, so the unit can be controlled even
// with no network at all (useful during the demo and in the simulator).
// Syntax: START | STOP | DUR:<minutes> | START <minutes>
void handleCommand(const char* msg) {
  char cmd[64];
  strncpy(cmd, msg, sizeof(cmd) - 1);
  cmd[sizeof(cmd) - 1] = '\0';

  // upper-case + strip spaces/CR, so "start 1", "Start 1", " START 1 " all work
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
    Serial.printf("[CMD] unknown command: %s\n", s);
  }
}

void onMqtt(char* topic, byte* payload, unsigned int len) {
  char msg[64];
  if (len >= sizeof(msg)) len = sizeof(msg) - 1;
  memcpy(msg, payload, len);
  msg[len] = '\0';
  Serial.printf("[MQTT] %s -> %s\n", topic, msg);
  handleCommand(msg);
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

// ---------------------------------------------------------------- setup
void setup() {
  Serial.begin(115200);
  delay(200);

  pinMode(PIN_FAN, OUTPUT);
  pinMode(PIN_LED, OUTPUT);
  pinMode(PIN_BTN, INPUT_PULLUP);
  fanSet(false);                    // fail-safe: fan OFF before anything else
  digitalWrite(PIN_LED, LOW);

  prefs.begin("shoedryer", false);
  gDurationMin = prefs.getFloat("dur", DEFAULT_DURATION_MIN);
  Serial.printf("[BOOT] default duration = %d min\n", (int)gDurationMin);

  dht.setup(PIN_DHT, DHTesp::DHT22);

  WiFi.mode(WIFI_STA);
  WiFi.setAutoReconnect(true);
  WiFi.begin(WIFI_SSID, WIFI_PASS, 6);   // channel 6 = Wokwi virtual AP

  mqtt.setServer(MQTT_HOST, MQTT_PORT);
  mqtt.setCallback(onMqtt);
  mqtt.setKeepAlive(30);

  goState(ST_IDLE, "boot");
  Serial.println("[BOOT] commands: START | STOP | START <minutes> | DUR:<minutes>");
}

// ---------------------------------------------------------------- loop
void loop() {
  mqttEnsure();
  mqtt.loop();
  serialConsole();

  // --- sensor sampling (every SAMPLE_MS) ---
  if (millis() - lastSample >= SAMPLE_MS) {
    lastSample = millis();
    TempAndHumidity th = dht.getTempAndHumidity();
    float t = th.temperature;
    float h = th.humidity;

    if (dht.getStatus() != DHTesp::ERROR_NONE || isnan(t) || isnan(h)) {
      if (++gDhtFails >= DHT_FAIL_LIMIT && state == ST_RUNNING) {
        Serial.printf("[DHT] read failed %d times, status=%d -> check wiring\n",
                      gDhtFails, (int)dht.getStatus());
        goState(ST_FAULT, "sensor_fail");
      }
    } else {
      gDhtFails = 0;
      gTemp = t;
      gHum  = h;
      gRhStartHint = (gHum >= 60.0f);

      // --- control logic: only while RUNNING ---
      if (state == ST_RUNNING) {
        unsigned long elapsed = millis() - runStartMs;

        // 1) safety: over-temperature -> hard stop
        if (gTemp > TEMP_CUTOFF_C) {
          goState(ST_FAULT, "over_temp");
        }
        // 2) timer expired -> normal finish
        else if (elapsed >= (unsigned long)(gDurationMin * 60000UL)) {
          goState(ST_DONE, "timer");
        }
        // 3) humidity early-stop (needs MIN_RUN_MS of drying first)
        else if (elapsed >= MIN_RUN_MS) {
          if (gHum <= RH_STOP_PCT) {
            if (rhLowSince == 0) rhLowSince = millis();
            else if (millis() - rhLowSince >= RH_CONFIRM_MS) goState(ST_DONE, "dry");
          } else {
            rhLowSince = 0;           // hysteresis: humidity rose again, reset
          }
        }
      }
    }
  }

  // --- telemetry (every PUBLISH_MS) ---
  if (millis() - lastPublish >= PUBLISH_MS) {
    lastPublish = millis();
    if (mqtt.connected()) {
      char buf[256];
      snprintf(buf, sizeof(buf),
               "{\"t\":%.1f,\"h\":%.1f,\"fan\":%d,\"state\":\"%s\","
               "\"duration_min\":%d,\"remain_s\":%ld,\"start_hint\":%d,"
               "\"rssi\":%d,\"uptime_s\":%lu}",
               isnan(gTemp) ? 0.0f : gTemp, isnan(gHum) ? 0.0f : gHum,
               state == ST_RUNNING ? 1 : 0, stateName(state), (int)gDurationMin,
               remainSeconds(), gRhStartHint ? 1 : 0, WiFi.RSSI(),
               millis() / 1000UL);
      mqtt.publish(TOPIC_TELEM, buf);
    }
  }

  // --- manual button (GPIO27) ---
  // The level must be stable for 40 ms before it counts, and two edges must be
  // at least 250 ms apart. Edges in the first 2 s after boot are ignored, so a
  // floating / noisy wire cannot start a cycle by itself.
  static bool btnRawLast = HIGH, btnStable = HIGH;
  static unsigned long btnChangeMs = 0, btnLastEdge = 0;
  bool raw = digitalRead(PIN_BTN);
  if (raw != btnRawLast) { btnRawLast = raw; btnChangeMs = millis(); }
  if (raw != btnStable && millis() - btnChangeMs >= 40 &&
      millis() - btnLastEdge >= 250 && millis() > 2000) {
    btnStable = raw;
    btnLastEdge = millis();
    if (btnStable == LOW) {
      Serial.printf("[BTN] press in state %s\n", stateName(state));
      if (state == ST_RUNNING) {
        stopCycle();
      } else if (state == ST_IDLE || state == ST_DONE) {
        startCycle(gDurationMin);
      } else {                        // FAULT -> acknowledge
        goState(ST_IDLE, "ack");
      }
    }
  }

  // --- LED status ---
  switch (state) {
    case ST_RUNNING: digitalWrite(PIN_LED, HIGH); break;
    case ST_DONE:                                  // slow blink
      if (millis() - lastLed > 500) { lastLed = millis(); ledOn = !ledOn; digitalWrite(PIN_LED, ledOn); }
      break;
    case ST_FAULT:                                 // fast blink
      if (millis() - lastLed > 150) { lastLed = millis(); ledOn = !ledOn; digitalWrite(PIN_LED, ledOn); }
      break;
    case ST_IDLE: digitalWrite(PIN_LED, LOW); break;
  }
}
