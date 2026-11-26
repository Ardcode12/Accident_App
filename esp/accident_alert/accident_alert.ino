#include <Wire.h>
#include <OneWire.h>
#include <DallasTemperature.h>
#include "MAX30100_PulseOximeter.h"

// MAX30100 connections
#define SDA_PIN 21
#define SCL_PIN 22

// DS18B20 DATA pin
#define TEMP_PIN 0

#define REPORT_INTERVAL 1000
#define TEMP_INTERVAL 1000

PulseOximeter pox;
OneWire oneWire(TEMP_PIN);
DallasTemperature tempSensor(&oneWire);

uint32_t lastReport = 0;
uint32_t lastTempRequest = 0;

float temperature = DEVICE_DISCONNECTED_C;
float heartRate = 0;
int spo2 = 0;

void onBeatDetected() {
  Serial.println("Heartbeat detected!");
}

void setup() {
  Serial.begin(115200);
  delay(1000);

  Serial.println();
  Serial.println("Wearable Patient Health Monitoring");
  Serial.println("----------------------------------");

  // Initialize MAX30100
  Wire.begin(SDA_PIN, SCL_PIN);

  Serial.println("Initializing MAX30100...");

  if (!pox.begin()) {
    Serial.println("MAX30100 initialization failed!");
    while (true) {
      delay(1000);
    }
  }

  pox.setOnBeatDetectedCallback(onBeatDetected);
  Serial.println("MAX30100 initialized successfully.");

  // Initialize DS18B20
  tempSensor.begin();
  tempSensor.setWaitForConversion(false);

  Serial.print("DS18B20 devices found: ");
  Serial.println(tempSensor.getDeviceCount());

  // Start first temperature conversion without waiting
  tempSensor.requestTemperatures();
  lastTempRequest = millis();

  Serial.println("Place your finger gently and keep it still.");
}

void loop() {
  // Update MAX30100 continuously
  pox.update();

  uint32_t now = millis();

  // Read temperature without blocking MAX30100 updates
  if (now - lastTempRequest >= TEMP_INTERVAL) {
    temperature = tempSensor.getTempCByIndex(0);
    tempSensor.requestTemperatures();
    lastTempRequest = now;
  }

  // Print readings periodically
  if (now - lastReport >= REPORT_INTERVAL) {
    lastReport = now;

    heartRate = pox.getHeartRate();
    spo2 = pox.getSpO2();

    Serial.println();
    Serial.println("---------- HEALTH DATA ----------");

    if (heartRate >= 40 && heartRate <= 200) {
      Serial.print("Heart Rate: ");
      Serial.print(heartRate, 1);
      Serial.println(" BPM");
    } else {
      Serial.println("Heart Rate: Waiting for valid reading");
    }

    if (spo2 >= 70 && spo2 <= 100) {
      Serial.print("SpO2: ");
      Serial.print(spo2);
      Serial.println(" %");
    } else {
      Serial.println("SpO2: Waiting for valid reading");
    }

    if (temperature != DEVICE_DISCONNECTED_C &&
        temperature > -55 && temperature <= 125) {
      Serial.print("Temperature: ");
      Serial.print(temperature, 2);
      Serial.println(" C");
    } else {
      Serial.println("Temperature: Waiting for valid reading");
    }

    Serial.println("---------------------------------");
  }
}