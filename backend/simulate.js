const http = require('http');

console.log("🚀 Biogas Plant Simulator Started...");
console.log("Sending simulated data to http://localhost:5000/api/sensors every 3 seconds.\n");

// Initial baseline values for a healthy digester
let currentTemp = 35.0;
let currentGas = 1200;
let currentPressure = 1013;
let currentHumidity = 75;

// Counter to create distinct phases (Normal, Drop, Spike)
let step = 0;

function generateSimulatedData() {
    step++;

    // Phase 1 (Steps 1-10): Normal random fluctuations
    if (step <= 10) {
        currentTemp += (Math.random() - 0.5) * 0.4; // minor drift
        currentGas += Math.floor((Math.random() - 0.5) * 40);
        currentPressure += (Math.random() - 0.5) * 5;
    } 
    // Phase 2 (Steps 11-20): Simulate a "Winter Drop" (Temp falls, Gas drops)
    else if (step <= 20) {
        currentTemp -= 0.8; // Falling fast
        currentGas -= 45;   // Production slowing down
        currentPressure -= 2;
    } 
    // Phase 3 (Steps 21-30): Simulate "High Pressure Blockage" & "Gas Spike"
    else if (step <= 30) {
        currentTemp += 0.2;
        currentGas += 120;     // Methane spike!
        currentPressure += 12; // Pressure climbing dangerously
    } 
    // Reset simulation loop
    else {
        step = 0;
        currentTemp = 35.0;
        currentGas = 1200;
        currentPressure = 1013;
    }

    // Keep humidity realistic
    currentHumidity += (Math.random() - 0.5) * 2;
    if (currentHumidity > 95) currentHumidity = 95;
    if (currentHumidity < 40) currentHumidity = 40;

    return {
        temperature: parseFloat(currentTemp.toFixed(2)),
        humidity: parseFloat(currentHumidity.toFixed(2)),
        pressure: parseFloat(currentPressure.toFixed(2)),
        gas: Math.max(0, Math.floor(currentGas))
    };
}

function sendData() {
    const payload = JSON.stringify(generateSimulatedData());
    
    const options = {
        hostname: 'localhost',
        port: 5000,
        path: '/api/sensors',
        method: 'POST',
        headers: {
            'Content-Type': 'application/json',
            'Content-Length': Buffer.byteLength(payload)
        }
    };

    const req = http.request(options, (res) => {
        let data = '';
        res.on('data', (chunk) => data += chunk);
        res.on('end', () => {
            console.log(`📡 Sent: ${payload} -> Backend Response: ${data}`);
        });
    });

    req.on('error', (e) => {
        console.error(`❌ Connection failed: Is server.js running? (${e.message})`);
    });

    req.write(payload);
    req.end();
}

// Send data every 3 seconds for quick visual testing
setInterval(sendData, 3000);