#include <Arduino.h>
#include <WiFi.h>
#include <WebServer.h>

WebServer server(80);

const char* ssid = "RAVEN";
const char* passwd = "ravenclaw";

#define PIN_ESP 2
#define PIN_KAMAR 4
#define PIN_TAMU 5
#define PIN_MAKAN 19
#define PIN_KIPAS 18
#define PIN_TV 21

bool kamarLedState = false;
bool tamuLedState = false;
bool makanLedState = false;
bool kipasState = false;
bool tvState = false;

// Helper function to set state
void handleToggle(bool &state, int pin) {
    state = !state;
    digitalWrite(pin, state ? HIGH : LOW);
    server.sendHeader("Access-Control-Allow-Origin", "*");
    server.send(200, "text/plain", state ? "ON" : "OFF");
}

void handleGet(bool state) {
    server.sendHeader("Access-Control-Allow-Origin", "*");
    server.send(200, "text/plain", state ? "ON" : "OFF");
}

void setKamarLed() { handleToggle(kamarLedState, PIN_KAMAR); }
void getKamarLed() { handleGet(kamarLedState); }

void setTamuLed() { handleToggle(tamuLedState, PIN_TAMU); }
void getTamuLed() { handleGet(tamuLedState); }

void setMakanLed() { handleToggle(makanLedState, PIN_MAKAN); }
void getMakanLed() { handleGet(makanLedState); }

void setKipas() { handleToggle(kipasState, PIN_KIPAS); }
void getKipas() { handleGet(kipasState); }

void setTv() { handleToggle(tvState, PIN_TV); }
void getTv() { handleGet(tvState); }

void setSemuaLampu() {
    if (server.hasArg("state")) {
        String stateArg = server.arg("state");
        bool turnOn = (stateArg == "ON");
        kamarLedState = turnOn;
        tamuLedState = turnOn;
        makanLedState = turnOn;
        digitalWrite(PIN_KAMAR, turnOn ? HIGH : LOW);
        digitalWrite(PIN_TAMU, turnOn ? HIGH : LOW);
        digitalWrite(PIN_MAKAN, turnOn ? HIGH : LOW);
        server.sendHeader("Access-Control-Allow-Origin", "*");
        server.send(200, "text/plain", turnOn ? "ON" : "OFF");
    } else {
        server.sendHeader("Access-Control-Allow-Origin", "*");
        server.send(400, "text/plain", "Missing state parameter");
    }
}

void setup() {
    Serial.begin(115200);

    pinMode(PIN_ESP, OUTPUT);
    pinMode(PIN_KAMAR, OUTPUT);
    pinMode(PIN_TAMU, OUTPUT);
    pinMode(PIN_MAKAN, OUTPUT);
    pinMode(PIN_KIPAS, OUTPUT);
    pinMode(PIN_TV, OUTPUT);

    digitalWrite(PIN_KAMAR, LOW);
    digitalWrite(PIN_TAMU, LOW);
    digitalWrite(PIN_MAKAN, LOW);
    digitalWrite(PIN_KIPAS, LOW);
    digitalWrite(PIN_TV, LOW);

    WiFi.begin(ssid, passwd);
    Serial.println("Connecting Wifi...");

    while (WiFi.status() != WL_CONNECTED)
    {
        digitalWrite(PIN_ESP, LOW);
        delay(1000);
        Serial.print(".");
    }

    digitalWrite(PIN_ESP, HIGH);
    Serial.println("");
    Serial.println("Connected to Wifi :");
    Serial.println(WiFi.localIP());

    server.on("/kamar", HTTP_GET, getKamarLed);
    server.on("/tamu", HTTP_GET, getTamuLed);
    server.on("/makan", HTTP_GET, getMakanLed);
    server.on("/kipas", HTTP_GET, getKipas);
    server.on("/tv", HTTP_GET, getTv);

    server.on("/kamar", HTTP_POST, setKamarLed);
    server.on("/tamu", HTTP_POST, setTamuLed);
    server.on("/makan", HTTP_POST, setMakanLed);
    server.on("/kipas", HTTP_POST, setKipas);
    server.on("/tv", HTTP_POST, setTv);
    
    server.on("/semuaLampu", HTTP_POST, setSemuaLampu);

    server.begin();
    Serial.println("Server On!");
}

void loop() {
    server.handleClient();
}