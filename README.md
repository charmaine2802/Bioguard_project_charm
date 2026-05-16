#  BioGuard Pro: Biogas Monitoring System

An offline, AI-assisted monitoring solution designed for small-scale cattle farm biogas digesters. This system uses an **ESP32** as a wireless access point to transmit sensor data to a **Node.js** backend, providing real-time safety alerts and biological trend analysis.

## Project Architecture

* **Hardware:** ESP32 (Access Point mode) + DHT22 (Temp/Hum), MQ5 (Gas), and BMP280 (Pressure).
* **Backend:** Node.js, Express, SQLite3.
* **Frontend:** HTML5, Tailwind CSS, Chart.js.
* **Network:** Fully Offline (ESP32 ↔ Laptop Bridge).

---

## Folder Structure

```text
/bioguard-project
│
├── /backend
│   ├── server.js            # Node.js Express server & AI Engine
│   ├── biogas.db           # SQLite Database (Auto-generated)
│   └── package.json        # Dependencies
│
├── /frontend               # UI Files (Sibling to backend)
│   ├── login.html          # Secure Access Page
│   └── dashboard.html      # Real-time Analytics & AI Insights
│
└── /esp32_firmware
    └── main.ino            # Arduino/C++ code for ESP32

```

---

## Deployment Instructions

### 1. Hardware Setup

1. Connect sensors to the ESP32.
2. Flash the ESP32 code with `WiFi.softAP("BioGuard_AP", "farm123")`.
3. The ESP32 will assign itself IP `192.168.4.1` and the laptop IP `192.168.4.2`.

### 2. Backend Installation

1. Open your terminal in the `/backend` folder.
2. Install dependencies:
```bash
npm install express sqlite3 cors express-session

```


3. Start the server:
```bash
node server.js

```



### 3. Accessing the Dashboard

1. Connect your laptop Wi-Fi to the **BioGuard_AP** network.
2. Open a browser and navigate to:
`[http://192.168.4.2:5000](http://192.168.4.2:5000)`
3. Login with:
* **Username:** `admin`
* **Password:** `farm123`



---

## AI Diagnostic Logic

The system utilizes a rule-based AI engine that analyzes the **last 5 data points** to identify:

* **Methane Trends:** Detects if gas production is rising (healthy) or falling (leak/acidification).
* **Thermal Stability:** Warns if the digester is losing heat too quickly for the bacteria to survive.
* **Critical Safety:** Immediate alerts for high-pressure buildup or gas leaks near the electronics.
* **Connectivity Check:** Notifies the user if data is "stale" (ESP32 offline).

---

##  Maintenance & Troubleshooting

* **Database:** The `biogas.db` file will grow over time. It is recommended to back up this file once every 6 months.
* **IP Conflicts:** Ensure the laptop has a "Reserved IP" in the ESP32 SoftAP settings if the connection drops.
* **Sensor Care:** The MQ5 sensor requires a 60-second "Burn-in" time upon power-up. Disregard high gas readings during the first minute of operation.

---

**Developed for sustainable farm energy management.**

```

```