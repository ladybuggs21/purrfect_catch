#include <Arduino.h>

// Set to 1 to test LED directly with the distance sensor (3-20 cm -> LED ON).
// Set back to 0 for normal game mode (LED only pulses when catching a fish).
#define DISTANCE_LED_TEST 0

// HC-SR04 Ultrasonic Sensor + LED + Buzzer for 2000s LED Aquarium Game
// Safe GPIOs on ESP32-S3 (avoiding 26-37 used by Flash/PSRAM, and 19-20 used by USB)
const int TRIG_PIN = 4;
const int ECHO_PIN = 5;
const int LED_PIN = 46;
const int BUZZER_PIN = 18;

const int LOW_TONE_HZ = 220;
const unsigned long SENSOR_INTERVAL_MS = 60;
const unsigned long LED_PULSE_MS = 500;
const unsigned long BUZZER_DURATION_MS = 650;

unsigned long lastSensorReadMs = 0;
unsigned long ledOffAtMs = 0;
unsigned long buzzerOffAtMs = 0;
bool ledPulseActive = false;
bool buzzerActive = false;
bool testLedOn = false;
String serialCmdBuffer = "";

void startLedPulse() {
  digitalWrite(LED_PIN, HIGH);
  ledPulseActive = true;
  ledOffAtMs = millis() + LED_PULSE_MS;
  Serial.printf("LED:PULSE_HIGH (GPIO %d)\n", LED_PIN);
}

void stopLed(const char* reason = "OFF") {
  digitalWrite(LED_PIN, LOW);
  ledPulseActive = false;
  Serial.printf("LED:%s_LOW (GPIO %d)\n", reason, LED_PIN);
}

void startRareBuzzer() {
  if (!buzzerActive) {
    tone(BUZZER_PIN, LOW_TONE_HZ);
    buzzerActive = true;
  }
  buzzerOffAtMs = millis() + BUZZER_DURATION_MS;
}

void stopBuzzer() {
  if (buzzerActive) {
    noTone(BUZZER_PIN);
    digitalWrite(BUZZER_PIN, LOW);
    buzzerActive = false;
  }
}

void handleCommand(String cmd) {
  cmd.trim();
  if (cmd == "LED_PULSE") {
    startLedPulse();
  } else if (cmd == "LED_ON") {
    ledPulseActive = false;
    digitalWrite(LED_PIN, HIGH);
    Serial.printf("LED:ON_HIGH (GPIO %d)\n", LED_PIN);
  } else if (cmd == "LED_OFF") {
    stopLed("OFF");
  } else if (cmd == "BUZZ_RARE") {
    startRareBuzzer();
  } else if (cmd == "RESET") {
    stopLed("RESET");
    stopBuzzer();
    Serial.println("ACK:RESET");
  }
}

void readSerialCommands() {
  while (Serial.available() > 0) {
    char c = (char)Serial.read();
    if (c == '\n' || c == '\r') {
      if (serialCmdBuffer.length() > 0) {
        handleCommand(serialCmdBuffer);
        serialCmdBuffer = "";
      }
    } else if (serialCmdBuffer.length() < 64) {
      serialCmdBuffer += c;
    }
  }
}

void updateOutputs() {
  unsigned long now = millis();
  if (ledPulseActive && (long)(now - ledOffAtMs) >= 0) {
    stopLed("PULSE_DONE");
  }
  if (buzzerActive && (long)(now - buzzerOffAtMs) >= 0) {
    stopBuzzer();
  }
}

void readAndSendDistance() {
  digitalWrite(TRIG_PIN, LOW);
  delayMicroseconds(2);
  digitalWrite(TRIG_PIN, HIGH);
  delayMicroseconds(10);
  digitalWrite(TRIG_PIN, LOW);

  // 25ms timeout (~4.2m max range) keeps loop responsive
  long duration = pulseIn(ECHO_PIN, HIGH, 25000);

  if (duration == 0) {
    Serial.println("DIST:OOR");
#if DISTANCE_LED_TEST
    if (testLedOn) {
      digitalWrite(LED_PIN, LOW);
      testLedOn = false;
      Serial.println("LED:TEST_OFF (OOR)");
    }
#endif
  } else {
    float distanceCm = (duration * 0.0343f) / 2.0f;
    Serial.printf("DIST:%.1f\n", distanceCm);
#if DISTANCE_LED_TEST
    bool inRange = (distanceCm >= 3.0f && distanceCm <= 20.0f);
    if (inRange && !testLedOn) {
      digitalWrite(LED_PIN, HIGH);
      testLedOn = true;
      Serial.printf("LED:TEST_ON (%.1f cm)\n", distanceCm);
    } else if (!inRange && testLedOn) {
      digitalWrite(LED_PIN, LOW);
      testLedOn = false;
      Serial.printf("LED:TEST_OFF (%.1f cm)\n", distanceCm);
    }
#endif
  }
}

void setup() {
  Serial.begin(115200);
  delay(500);

  pinMode(TRIG_PIN, OUTPUT);
  pinMode(ECHO_PIN, INPUT);
  pinMode(LED_PIN, OUTPUT);
  pinMode(BUZZER_PIN, OUTPUT);

  digitalWrite(TRIG_PIN, LOW);
  digitalWrite(LED_PIN, HIGH);
  Serial.printf("LED:BOOT_TEST_HIGH (GPIO %d)\n", LED_PIN);
  delay(300);
  digitalWrite(LED_PIN, LOW);
  Serial.printf("LED:BOOT_TEST_LOW (GPIO %d)\n", LED_PIN);
  digitalWrite(BUZZER_PIN, LOW);

  Serial.println("READY:KITTY_AQUARIUM");
}

void loop() {
  readSerialCommands();
  updateOutputs();

  unsigned long now = millis();
  if (now - lastSensorReadMs >= SENSOR_INTERVAL_MS) {
    lastSensorReadMs = now;
    readAndSendDistance();
  }
}
