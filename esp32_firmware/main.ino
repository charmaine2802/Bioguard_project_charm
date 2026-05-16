#include <WiFi.h>
#include <HTTPClient.h>
#include <DHT.h>
#include <Adafruit_BMP280.h>
#include <Wire.h>

#define DHTPIN 4
#define DHTTYPE DHT22
DHT dht(DHTPIN, DHTTYPE);
#define MQ5_PIN 34
Adafruit_BMP280 bmp;

const char* ssid = "ESP";
const char* password = "123456789";
const char* serverName = "http://192.168.4.2:5000/api/sensors";

void setup() {
  Serial.begin(115200);
  dht.begin();

  if (!bmp.begin(0x76)) {
    Serial.println("BMP280 not found");
  }

  Serial.println("All sensors initialized");

  WiFi.begin(ssid, password);
  while (WiFi.status() != WL_CONNECTED) {
    delay(500);
    Serial.print(".");
  }
  Serial.println("\nConnected!");
  Serial.print("ESP32 IP: ");
  Serial.println(WiFi.localIP());
}

void loop() {
  float temp = dht.readTemperature();
  float humidity = dht.readHumidity();
  float pressure = bmp.readPressure() / 100.0F;
  float altitude = bmp.readAltitude();
  int gasValue = analogRead(MQ5_PIN); 

 
  if (isnan(temp) || isnan(humidity)) {
    Serial.println("Failed to read from DHT22");
  } else if (isnan(pressure) || isnan(altitude)) {
    Serial.println("Failed to read from BMP280");
  } else {
    
    Serial.print("Temp: "); Serial.print(temp); Serial.println("°C");
    Serial.print("Humidity: "); Serial.print(humidity); Serial.println(" %");
    Serial.print("Pressure: "); Serial.print(pressure); Serial.println(" hPa");
    Serial.print("Altitude: "); Serial.print(altitude); Serial.println(" m");
    Serial.print("Gas: "); Serial.println(gasValue);

    if (WiFi.status() == WL_CONNECTED) {
      HTTPClient http;
      http.begin(serverName);
      http.addHeader("Content-Type", "application/json");

      
      String jsonData = "{";
      jsonData += "\"temperature\":" + String(temp) + ",";
      jsonData += "\"humidity\":" + String(humidity) + ",";
      jsonData += "\"pressure\":" + String(pressure) + ",";
      jsonData += "\"gas\":" + String(gasValue);
      jsonData += "}";

      Serial.println("Sending JSON...");
      int httpResponseCode = http.POST(jsonData);

      Serial.print("Server response: ");
      Serial.println(httpResponseCode);
      
      http.end();
    }
  }

  delay(5000); 
}