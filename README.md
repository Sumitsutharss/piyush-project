# RADAR-X — Tactical Cyber Radar Dashboard

> **AUTONOMOUS OBJECT DETECTION SYSTEM**  
> *Tactical // Cyber Defense Monitoring Console*

RADAR-X transforms an Arduino + HC-SR04 ultrasonic sensor and SG90 servo motor setup into a real-time, browser-based tactical monitoring dashboard.

---

## ⚡ Features

- **Direct Web Serial Communication**: Connects directly from Google Chrome or Microsoft Edge to your Arduino over USB (9600 Baud) without needing external middleware, Node serial bridges, or Processing.
- **Polar Vector Scope**: 0°–180° sweep with concentric range rings, angle lines, degree ticks, and phosphorescent beam decay.
- **Live Target Lock Reticle**: Automatically locks onto targets within range (< 40cm), displays dynamic reticles, coordinates, and hit counters.
- **Target Analysis & Telemetry Matrix**: Live azimuth, range, sweep vector, system health matrix, packet count, latency, and uptime.
- **Real-Time Terminal Feed**: Bounded event log capturing raw packets, acquisitions, warnings, and system events.
- **Procedural Cyber Audio Synthesizer**: Web Audio API-generated tones for boot sequence, sweep ticks, target locks, and proximity warnings.
- **Simulation Mode**: Fallback mode to demonstrate full functionality without physical hardware connected.

---

## 🛠 Hardware Setup

| Component | Pin Connection |
| :--- | :--- |
| **HC-SR04 Trig** | Arduino Pin 10 |
| **HC-SR04 Echo** | Arduino Pin 11 |
| **SG90 Servo Signal** | Arduino Pin 12 |
| **VCC** | 5V |
| **GND** | GND |

Arduino sketch is available in [`arduino/radar_sensor.ino`](arduino/radar_sensor.ino).

---

## 🚀 Getting Started

### 1. Install Dependencies
```bash
npm install
```

### 2. Start Local Development Server
```bash
npm run dev
```
Open `http://localhost:5173/` in Chrome or Edge.

### 3. Connect Arduino
1. Flash your Arduino with the provided sketch.
2. Close the Arduino IDE Serial Monitor / Processing window (to release COM port).
3. Click **`[ CONNECT ARDUINO ]`** in the dashboard footer.
4. Select your COM port from the browser prompt.

---

## 📦 Build for Production
```bash
npm run build
```

---

## 🛡 Credits
- **Organization**: DRDO // Project Interface
- **Division**: TEAM RADARX // Sensor Systems Division
- **Repository**: [Sumitsutharss/radarx](https://github.com/Sumitsutharss/radarx)
