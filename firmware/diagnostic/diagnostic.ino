// ============================================================
//  WIRING / SENSOR CHECK - Smart Shoe Dryer
//  Not the project firmware: this only measures the two inputs so you can
//  tell a wiring problem from a logic problem.
//    - GPIO27 (button)  : level + how many times it changed in the last second
//    - GPIO4  (DHT22)   : status code + temperature + humidity
//  Upload this, open Serial Monitor at 115200 and read 10 lines.
// ============================================================

#include <DHTesp.h>

#define PIN_DHT 4
#define PIN_BTN 27

DHTesp dht;
bool   lastLevel   = HIGH;
int    changes     = 0;
unsigned long lastTick = 0;
unsigned long lastReport = 0;

const char* statusName(DHTesp::DHT_ERROR_t s) {
  switch (s) {
    case DHTesp::ERROR_NONE:     return "OK";
    case DHTesp::ERROR_TIMEOUT:  return "TIMEOUT (sensor not answering / wrong pin)";
    case DHTesp::ERROR_CHECKSUM: return "CHECKSUM (bad cable / missing pull-up)";
  }
  return "UNKNOWN";
}

void setup() {
  Serial.begin(115200);
  delay(300);
  pinMode(PIN_BTN, INPUT_PULLUP);
  dht.setup(PIN_DHT, DHTesp::DHT22);
  Serial.println();
  Serial.println("=== SMART SHOE DRYER - WIRING CHECK ===");
  Serial.println("Expected with nothing pressed: GPIO27 = 1 (HIGH) and 0 changes/second");
  Serial.println("Expected with DHT22 wired        : status OK");
  Serial.println("--------------------------------------");
}

void loop() {
  // count edges on the button pin
  bool level = digitalRead(PIN_BTN);
  if (level != lastLevel) {
    changes++;
    lastLevel = level;
  }

  // once per second: report
  if (millis() - lastTick >= 1000) {
    lastTick = millis();
    TempAndHumidity th = dht.getTempAndHumidity();
    Serial.printf("GPIO27=%d  edges/s=%d  | DHT22 status=%-42s T=%6.1f  RH=%6.1f\n",
                  level ? 1 : 0, changes,
                  statusName(dht.getStatus()), th.temperature, th.humidity);
    changes = 0;
    lastReport = millis();
  }

  // after 8 s, print a verdict
  static bool verdictDone = false;
  if (!verdictDone && millis() - lastReport > 0 && millis() > 8000) {
    verdictDone = true;
    Serial.println("--------------------------------------");
    if (dht.getStatus() != DHTesp::ERROR_NONE)
      Serial.println("VERDICT: DHT22 tidak kebaca. Cek: VCC=3V3, DATA=GPIO4, GND=GND, pull-up 10k.");
    else
      Serial.println("VERDICT: DHT22 OK.");
  }
}
