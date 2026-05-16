import json
import random
import time
import urllib.request

print("🚀 Biogas Plant Python Simulator Started...")
print("Sending simulated data to http://localhost:5000/api/sensors every 3 seconds.\n")

# Initial baseline values for a healthy digester
current_temp = 35.0
current_gas = 1200
current_pressure = 1013
current_humidity = 75

step = 0
url = "http://localhost:5000/api/sensors"

while True:
    step += 1

    # Phase 1 (Steps 1-10): Normal random fluctuations
    if step <= 10:
        current_temp += (random.random() - 0.5) * 0.4
        current_gas += random.randint(-20, 20)
        current_pressure += (random.random() - 0.5) * 5
    
    # Phase 2 (Steps 11-20): Simulate a "Winter Drop" (Temp falls, Gas drops)
    elif step <= 20:
        current_temp -= 0.8
        current_gas -= 45
        current_pressure -= 2
    
    # Phase 3 (Steps 21-30): Simulate "High Pressure Blockage" & "Gas Spike"
    elif step <= 30:
        current_temp += 0.2
        current_gas += 120
        current_pressure += 12
    
    # Reset simulation loop
    else:
        step = 0
        current_temp = 35.0
        current_gas = 1200
        current_pressure = 1013

    # Keep humidity realistic
    current_humidity += (random.random() - 0.5) * 2
    current_humidity = max(40, min(95, current_humidity))
    current_gas = max(0, int(current_gas))

    # Construct the payload dictionary
    payload = {
        "temperature": round(current_temp, 2),
        "humidity": round(current_humidity, 2),
        "pressure": round(current_pressure, 2),
        "gas": current_gas
    }

    # Convert to JSON string and encode to bytes
    json_data = json.dumps(payload).encode('utf-8')

    # Create the HTTP Request object
    req = urllib.request.Request(
        url, 
        data=json_data, 
        headers={'Content-Type': 'application/json'},
        method='POST'
    )

    try:
        # Send request and read response
        with urllib.request.urlopen(req) as response:
            res_body = response.read().decode('utf-8')
            print(f"📡 Sent: {payload} -> Backend Response: {res_body}")
    except Exception as e:
        print(f"❌ Connection failed: Is server.js running? ({e})")

    # Wait 3 seconds before next iteration
    time.sleep(5)