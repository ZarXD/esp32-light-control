# ESP32 Smart Home Light Control

This project is an ESP32-based smart home control system built with PlatformIO and the Arduino framework. It features a REST API to control various appliances (lights, fan, TV) and comes with a beautifully designed, physics-based liquid glass web dashboard ("IZAA LABS").

## Features

- **ESP32 Web Server**: Hosts RESTful API endpoints for device control.
- **Appliance Control**: Manages multiple appliances via GPIO pins:
  - Bedroom Light (Kamar)
  - Living Room Light (Tamu)
  - Dining Room Light (Makan)
  - Fan (Kipas)
  - TV
- **"IZAA LABS" Premium Dashboard**: A responsive, mobile-first web interface featuring a custom liquid glass physics engine with backdrop-filter/SVG fallback, spring-based animations, and refraction effects.
- **CORS Support**: API allows cross-origin requests, so the dashboard can be hosted independently or locally.

## Project Structure

- `src/main.cpp`: Main ESP32 application code setting up the WiFi connection and HTTP server.
- `dashboard/`: The UI files (`index.html`, `style.css`, `script.js`) for the IZAA LABS dashboard.
- `platformio.ini`: PlatformIO configuration file for the ESP32 environment.

## API Endpoints

All endpoints support `GET` (for current state) and `POST` (to toggle the state). The API returns `ON` or `OFF` as plaintext.

- `/kamar` - Bedroom Light (Pin 4)
- `/tamu` - Living Room Light (Pin 5)
- `/makan` - Dining Room Light (Pin 19)
- `/kipas` - Fan (Pin 18)
- `/tv` - TV (Pin 21)
- `/semuaLampu` - Control all lights (POST only, requires `state=ON` or `state=OFF` parameter).

## Setup & Deployment

### Hardware Setup
1. Connect LEDs/relays to the following ESP32 pins:
   - Built-in LED: 2 (WiFi Status indicator)
   - Bedroom: 4
   - Living Room: 5
   - Dining Room: 19
   - Fan: 18
   - TV: 21

### Software Setup (ESP32)
1. Open the project in VS Code with the **PlatformIO** extension.
2. Update the WiFi credentials in `src/main.cpp`:
   ```cpp
   const char* ssid = "YOUR_WIFI_SSID";
   const char* passwd = "YOUR_WIFI_PASSWORD";
   ```
3. Build and Upload to your ESP32 board (`env:esp32dev`).
4. Check the Serial Monitor (115200 baud) for the ESP32's assigned IP address.

### Dashboard Setup
1. Update the API URL in `dashboard/script.js` to match your ESP32's IP address.
2. Open `dashboard/index.html` in your browser. (Note: Chromium-based browsers are recommended for full backdrop-filter SVG support).
